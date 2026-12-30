import express from 'express';
import cors from 'cors';
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import crypto from 'crypto';
import rateLimit from 'express-rate-limit';
import fs from 'fs';
import path from 'path';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));

app.get('/api/health', (req, res) => res.status(200).send('OK'));

// SECURED: Supabase Connection Configuration (Primary Catalog & Orders)
// Using SUPABASE_SECRET_KEY so the backend has full access
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SECRET_KEY;
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// SECURED: Supabase Connection Configuration (Secondary Proofs Database)
const PROOF_SUPABASE_URL = process.env.VITE_PROOF_SUPABASE_URL;
// Use Secret Key to bypass RLS for admin uploads
const PROOF_SUPABASE_KEY = process.env.PROOF_SUPABASE_SECRET_KEY || process.env.SUPABASE_SECRET_KEY || process.env.VITE_PROOF_SUPABASE_KEY;
const proofSupabase = createClient(PROOF_SUPABASE_URL, PROOF_SUPABASE_KEY);

// RATE LIMITER: Protect orders endpoint from bot spam and carding attacks
const orderLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute window
  max: 3, // Limit each IP to 3 order requests per minute
  message: { error: "Too many orders created from this IP, please try again after a minute." },
  standardHeaders: true,
  legacyHeaders: false,
});

// ==================== ADMIN ENDPOINTS ====================
app.post('/api/admin/login', async (req, res) => {
  const { username, password } = req.body;
  
  try {
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password required' });
    }

    // Query the 'admins' table in Supabase
    const { data, error } = await supabase
      .from('admins')
      .select('*')
      .eq('username', username)
      .eq('password', password);

    if (error) throw error;

    if (data && data.length > 0) {
      res.json({ success: true });
    } else {
      res.status(401).json({ error: 'Invalid credentials' });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==================== PRODUCTS ENDPOINTS ====================

const settingsCache = {};
const settingsCacheTime = {};

// ==================== SETTINGS WRAPPER (SUPABASE) ====================
async function getSetting(key, defaultVal, filePath, bypassCache = false) {
  if (!bypassCache && settingsCache[key] && Date.now() - (settingsCacheTime[key] || 0) < CACHE_DURATION) {
    return settingsCache[key];
  }
  try {
    const { data, error } = await supabase.from('store_settings').select('value').eq('id', key).single();
    if (error) throw error;
    if (data) {
      settingsCache[key] = data.value;
      settingsCacheTime[key] = Date.now();
      return data.value;
    }
  } catch (err) {
    try {
      if (fs.existsSync(filePath)) {
        return JSON.parse(fs.readFileSync(filePath, 'utf8'));
      }
    } catch(e) {}
  }
  return defaultVal;
}

async function setSetting(key, val, filePath) {
  settingsCache[key] = val;
  settingsCacheTime[key] = Date.now();
  try {
    const { error } = await supabase.from('store_settings').upsert({ id: key, value: val });
    if (error) throw error;
  } catch (err) {
    try {
      fs.writeFileSync(filePath, JSON.stringify(val, null, 2), 'utf8');
    } catch(e) {}
  }
}

// ==================== SUBSCRIPTIONS ENDPOINTS ====================

const subscriptionsOrderPath = path.join(process.cwd(), 'subscriptions_order.json');

app.get('/api/subscriptions/order', async (req, res) => {
  res.json(await getSetting('subscriptionsOrder', [], subscriptionsOrderPath));
});

app.put('/api/subscriptions/order', async (req, res) => {
  try { 
    await setSetting('subscriptionsOrder', req.body, subscriptionsOrderPath); 
    res.json({success:true}); 
  } catch(e) { 
    res.status(500).json({error:e.message}); 
  }
});

app.get('/api/subscriptions', async (req, res) => {
  try {
    const { data, error } = await supabase.from('subscriptions').select('*').order('id', { ascending: true });
    if (error) throw error;
    
    const formattedData = data.map(sub => ({
      id: sub.id.toString(),
      name: sub.name,
      logoUrl: sub.logo_url,
      bannerUrl: sub.banner_url,
      themeColor: sub.theme_color,
      badge: sub.badge,
      description: sub.description,
      pricing: sub.pricing ? JSON.parse(sub.pricing) : [],
      details: sub.details ? JSON.parse(sub.details) : []
    }));
    
    res.json(formattedData);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/subscriptions', async (req, res) => {
  try {
    const sub = req.body;
    const dbSub = {
      name: sub.name,
      logo_url: sub.logoUrl,
      banner_url: sub.bannerUrl,
      theme_color: sub.themeColor,
      badge: sub.badge,
      description: sub.description,
      pricing: JSON.stringify(sub.pricing),
      details: JSON.stringify(sub.details)
    };
    const { data, error } = await supabase.from('subscriptions').insert([dbSub]).select();
    if (error) throw error;
    
    const inserted = data[0];
    res.json({
      id: inserted.id.toString(),
      name: inserted.name,
      logoUrl: inserted.logo_url,
      bannerUrl: inserted.banner_url,
      themeColor: inserted.theme_color,
      badge: inserted.badge,
      description: inserted.description,
      pricing: JSON.parse(inserted.pricing),
      details: JSON.parse(inserted.details)
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/subscriptions/:id', async (req, res) => {
  try {
    const sub = req.body;
    const dbSub = {
      name: sub.name,
      logo_url: sub.logoUrl,
      banner_url: sub.bannerUrl,
      theme_color: sub.themeColor,
      badge: sub.badge,
      description: sub.description,
      pricing: JSON.stringify(sub.pricing),
      details: JSON.stringify(sub.details)
    };
    const { data, error } = await supabase.from('subscriptions').update(dbSub).eq('id', req.params.id).select();
    if (error) throw error;
    
    const updated = data[0];
    res.json({
      id: updated.id.toString(),
      name: updated.name,
      logoUrl: updated.logo_url,
      bannerUrl: updated.banner_url,
      themeColor: updated.theme_color,
      badge: updated.badge,
      description: updated.description,
      pricing: JSON.parse(updated.pricing),
      details: JSON.parse(updated.details)
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/subscriptions/:id', async (req, res) => {
  try {
    const { error } = await supabase.from('subscriptions').delete().eq('id', req.params.id);
    if (error) throw error;
    res.json({ message: 'Deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const productsOrderPath = path.join(process.cwd(), 'products_order.json');
const heroOrderPath = path.join(process.cwd(), 'hero_order.json');

app.get('/api/products/order', async (req, res) => {
  res.json(await getSetting('productsOrder', [], productsOrderPath));
});

app.put('/api/products/order', async (req, res) => {
  try { 
    await setSetting('productsOrder', req.body, productsOrderPath); 
    res.json({success:true}); 
  } catch(e) { 
    res.status(500).json({error:e.message}); 
  }
});

app.get('/api/products/hero-order', async (req, res) => {
  res.json(await getSetting('heroOrder', [], heroOrderPath));
});

app.put('/api/products/hero-order', async (req, res) => {
  try { 
    await setSetting('heroOrder', req.body, heroOrderPath); 
    res.json({success:true}); 
  } catch(e) { 
    res.status(500).json({error:e.message}); 
  }
});

let cachedProducts = null;
let productsCacheTime = 0;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minute cache

const gameExtraPath = path.join(process.cwd(), 'game_extra.json');

app.get('/api/products', async (req, res) => {
  try {
    res.set('Cache-Control', 'public, max-age=10, stale-while-revalidate=86400');
    if (cachedProducts && Date.now() - productsCacheTime < CACHE_DURATION) {
      return res.json(cachedProducts);
    }
    
    const { data, error } = await supabase.from('products').select('*');
    if (error) throw error;
    
    const extraData = await getSetting('gameExtraData', {}, gameExtraPath);
    const mergedData = data.map(game => ({
      ...game,
      ...(extraData[game.title] || {})
    }));
    
    cachedProducts = mergedData;
    productsCacheTime = Date.now();
    res.json(mergedData);
  } catch (err) {
    if (cachedProducts) return res.json(cachedProducts);
    res.status(500).json({ error: err.message });
  }
});

const PRODUCT_DB_COLUMNS = [
  'title',
  'price',
  'originalPrice',
  'onSale',
  'categories',
  'description',
  'customCoverUrl',
  'showInHero',
  'isFeaturedPromo',
  'isPlayerReview',
  'trailer',
  'isRentable',
  'rentPrice',
  'variants',
  'screenshots',
  'sysReqMinimum',
  'sysReqRecommended',
  'horizontalCoverUrl',
];

function pickProductDbFields(body) {
  const clean = {};
  for (const col of PRODUCT_DB_COLUMNS) {
    if (body[col] !== undefined) {
      clean[col] = body[col];
    }
  }
  return clean;
}

function sanitizeAllowedMonths(val) {
  if (!Array.isArray(val)) return undefined;
  const cleaned = [1, 2, 3].filter((m) => val.includes(m));
  if (!cleaned.includes(1)) cleaned.unshift(1);
  return cleaned;
}

app.post('/api/products', async (req, res) => {
  try {
    const { customTags, tagColors, releaseDate, isAvailable, officialStorePrice, genre, allowedMonths } = req.body;
    const dbGame = pickProductDbFields(req.body);
    const { data, error } = await supabase.from('products').insert([dbGame]).select();
    if (error) throw error;
    
    const inserted = data[0];
    const cleanMonths = sanitizeAllowedMonths(allowedMonths);
    const extraData = await getSetting('gameExtraData', {}, gameExtraPath, true);
    const nextExtra = {
      ...(extraData[inserted.title] || {}),
      ...(customTags !== undefined ? { customTags } : {}),
      ...(tagColors !== undefined ? { tagColors } : {}),
      ...(releaseDate !== undefined ? { releaseDate } : {}),
      ...(isAvailable !== undefined ? { isAvailable } : { isAvailable: true }),
      ...(officialStorePrice !== undefined ? { officialStorePrice } : {}),
      ...(genre !== undefined ? { genre } : {}),
      ...(cleanMonths !== undefined ? { allowedMonths: cleanMonths } : {}),
    };
    extraData[inserted.title] = nextExtra;
    await setSetting('gameExtraData', extraData, gameExtraPath);
    
    cachedProducts = null;
    res.json({ ...inserted, ...nextExtra });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/products/:title', async (req, res) => {
  try {
    const title = decodeURIComponent(req.params.title);
    const { customTags, tagColors, releaseDate, isAvailable, officialStorePrice, genre, allowedMonths } = req.body;
    const dbGame = pickProductDbFields(req.body);
    const { data, error } = await supabase
      .from('products')
      .update(dbGame)
      .eq('title', title)
      .select();
    if (error) throw error;
    if (!data || data.length === 0) {
      return res.status(404).json({ error: `Product "${title}" not found in database` });
    }
    
    const updated = data[0];
    const cleanMonths = sanitizeAllowedMonths(allowedMonths);
    const extraData = await getSetting('gameExtraData', {}, gameExtraPath, true);
    const prevExtra = extraData[title] || {};
    const nextExtra = {
      ...prevExtra,
      ...(customTags !== undefined ? { customTags } : {}),
      ...(tagColors !== undefined ? { tagColors } : {}),
      ...(releaseDate !== undefined ? { releaseDate } : {}),
      ...(isAvailable !== undefined ? { isAvailable } : {}),
      ...(officialStorePrice !== undefined ? { officialStorePrice } : {}),
      ...(genre !== undefined ? { genre } : {}),
      ...(cleanMonths !== undefined ? { allowedMonths: cleanMonths } : {}),
    };
    extraData[updated.title] = nextExtra;
    
    // If title changed, clean up old title
    if (updated.title !== title) {
      delete extraData[title];
    }
    await setSetting('gameExtraData', extraData, gameExtraPath);
    
    cachedProducts = null;
    res.json({ ...updated, ...nextExtra });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/products/:title', async (req, res) => {
  try {
    const title = decodeURIComponent(req.params.title);
    const { error } = await supabase.from('products').delete().eq('title', title);
    if (error) throw error;
    
    const extraData = await getSetting('gameExtraData', {}, gameExtraPath);
    if (extraData[title]) {
      delete extraData[title];
      await setSetting('gameExtraData', extraData, gameExtraPath);
    }
    
    cachedProducts = null;
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==================== UPCOMING GAMES ENDPOINTS ====================

app.get('/api/upcoming', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('upcoming')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      if (error.code === 'PGRST205') return res.json([]);
      throw error;
    }
    res.json(data || []);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/upcoming', async (req, res) => {
  try {
    const { title, price, release_date, customCoverUrl, description } = req.body;
    const finalPrice = price || 'TBA';

    const { data, error } = await supabase
      .from('upcoming')
      .insert([{ 
        title, 
        price: finalPrice, 
        release_date, 
        customCoverUrl,
        description 
      }])
      .select();

    if (error) throw error;
    res.json({ success: true, data: data[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/upcoming/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { title, price, release_date, customCoverUrl, description } = req.body;
    const finalPrice = price || 'TBA';
    
    const { data, error } = await supabase
      .from('upcoming')
      .update({ 
        title, 
        price: finalPrice, 
        release_date, 
        customCoverUrl,
        description 
      })
      .eq('id', id)
      .select();

    if (error) throw error;
    res.json({ success: true, data: data[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/upcoming/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { error } = await supabase
      .from('upcoming')
      .delete()
      .eq('id', id);

    if (error) throw error;
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==================== IMAGE UPLOAD ENDPOINT (PRIMARY) ====================
app.post('/api/upload', async (req, res) => {
  try {
    const { title, base64Image } = req.body;
    if (!base64Image) {
      return res.status(400).json({ error: 'No image provided' });
    }

    const base64Data = Buffer.from(base64Image.replace(/^data:image\/\w+;base64,/, ''), 'base64');
    const fileExtension = base64Image.substring(base64Image.indexOf('/') + 1, base64Image.indexOf(';')) || 'png';
    const fileName = `${Date.now()}-${title.toLowerCase().replace(/[^a-z0-9]/g, '-')}.${fileExtension}`;

    const { error } = await supabase.storage
      .from('covers')
      .upload(fileName, base64Data, {
        contentType: `image/${fileExtension}`,
        upsert: true
      });

    if (error) throw error;

    const { data: publicURLData } = supabase.storage
      .from('covers')
      .getPublicUrl(fileName);

    res.json({ url: publicURLData.publicUrl });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==================== PROOF SCREENSHOT UPLOAD ENDPOINT (SECONDARY DB) ====================
app.post('/api/upload-proof', async (req, res) => {
  try {
    const { base64Image } = req.body;
    if (!base64Image) {
      return res.status(400).json({ error: 'No image provided' });
    }

    const base64Data = Buffer.from(base64Image.replace(/^data:image\/\w+;base64,/, ''), 'base64');
    const fileExtension = base64Image.substring(base64Image.indexOf('/') + 1, base64Image.indexOf(';')) || 'png';
    const fileName = `proof-${Date.now()}.${fileExtension}`;

    const { error: uploadError } = await proofSupabase.storage
      .from('proofs')
      .upload(fileName, base64Data, {
        contentType: `image/${fileExtension}`,
        upsert: true
      });

    if (uploadError) throw uploadError;

    const { data: publicURLData } = proofSupabase.storage
      .from('proofs')
      .getPublicUrl(fileName);

    const { error: dbError } = await proofSupabase
      .from('proofs')
      .insert([{ image_url: publicURLData.publicUrl, created_at: new Date() }]);

    if (dbError) {
      console.warn('Proof storage uploaded, but database record insertion failed:', dbError.message);
    }

    res.json({ success: true, url: publicURLData.publicUrl });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==================== GET PROOFS ENDPOINT ====================
app.get('/api/proofs', async (req, res) => {
  try {
    const { data, error } = await proofSupabase.storage.from('proofs').list('', {
      limit: 100,
      sortBy: { column: 'created_at', order: 'desc' },
    });

    if (error) throw error;
    if (!data) return res.json([]);

    const proofsWithUrls = data
      .filter(file => file.name !== '.emptyFolderPlaceholder')
      .map(file => {
        const { data: publicUrlData } = proofSupabase.storage
          .from('proofs')
          .getPublicUrl(file.name);
        return publicUrlData.publicUrl;
      });

    res.json(proofsWithUrls);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==================== DELETE PROOF ENDPOINT ====================
app.delete('/api/proofs', async (req, res) => {
  try {
    const { url } = req.body;
    if (!url) return res.status(400).json({ error: 'URL is required' });
    
    const fileName = url.split('/').pop();
    
    const { error: storageError } = await proofSupabase.storage
      .from('proofs')
      .remove([fileName]);
      
    if (storageError) throw storageError;

    // Optional: Try deleting from DB as well if it exists
    await proofSupabase.from('proofs').delete().eq('image_url', url);

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==================== COLLECTIONS ENDPOINTS ====================

app.get('/api/collections', async (req, res) => {
  try {
    const { data, error } = await supabase.from('collections').select('*');
    if (error) throw error;
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/collections', async (req, res) => {
  try {
    const { id, title, description, banner, customBannerUrl, keywords } = req.body;
    const { data, error } = await supabase.from('collections').insert([{
      id, 
      title, 
      description, 
      banner, 
      custom_banner_url: customBannerUrl, 
      keywords
    }]).select();
    if (error) throw error;
    res.json(data[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/collections/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, banner, customBannerUrl, keywords } = req.body;
    const { data, error } = await supabase.from('collections').update({
      title, 
      description, 
      banner, 
      custom_banner_url: customBannerUrl, 
      keywords
    }).eq('id', id).select();
    if (error) throw error;
    res.json(data[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/collections/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { error } = await supabase.from('collections').delete().eq('id', id);
    if (error) throw error;
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==================== ORDERS ENDPOINT (SECURED & RATE LIMITED) ====================

app.post('/api/orders', orderLimiter, async (req, res) => {
  try {
    const { customerName, mobileNumber, totalAmount, items } = req.body;

    // Input Validation to reject bot spam (e.g. repetitive "candy" names or empty fields)
    if (
      !customerName || 
      customerName.toLowerCase().includes('candy') || 
      customerName.trim().length < 2 ||
      customerName.length > 50
    ) {
      return res.status(400).json({ error: "Invalid customer name or spam pattern detected." });
    }

    const uniqueOrderId = `ORD-${Date.now()}`;

    const { data: orderData, error: orderError } = await supabase
      .from('orders')
      .insert([
        { 
          order_id: uniqueOrderId,
          customer_name: customerName, 
          customer_phone: mobileNumber, 
          total_amount: totalAmount,
          status: 'pending'
        }
      ])
      .select();

    if (orderError) throw orderError;
    const createdOrder = orderData[0];

    if (items && items.length > 0) {
      const orderItemsRows = items.map(item => {
        const cleanPrice = parseFloat(item.price.replace(/[^0-9.]/g, '')) || 0;
        return {
          id: crypto.randomUUID(),
          order_id: createdOrder.id,
          product_name: item.title,
          quantity: 1,
          price: cleanPrice
        };
      });

      const { error: itemsError } = await supabase
        .from('orderitem')
        .insert(orderItemsRows);

      if (itemsError) throw itemsError;
    }

    res.json({ success: true, orderId: uniqueOrderId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==================== RENT TRACKING ENDPOINTS (SUPABASE) ====================

app.get('/api/rents', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('rents')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    
    // Map snake_case from DB to camelCase for Frontend
    const formattedData = data.map(rent => ({
      id: rent.id,
      customerName: rent.customer_name,
      mobileNumber: rent.mobile_number,
      totalAmount: rent.total_amount,
      items: typeof rent.items === 'string' ? JSON.parse(rent.items) : rent.items,
      status: rent.status,
      created_at: rent.created_at
    }));

    res.json(formattedData);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/rents', async (req, res) => {
  try {
    const { customerName, mobileNumber, totalAmount, items } = req.body;
    
    const dbRent = {
      customer_name: customerName,
      mobile_number: mobileNumber,
      total_amount: totalAmount,
      items: items // Supabase handles JSONB arrays directly
    };

    const { data, error } = await supabase.from('rents').insert([dbRent]).select();
    
    if (error) throw error;

    const inserted = data[0];
    res.json({ 
      success: true, 
      data: {
        id: inserted.id,
        customerName: inserted.customer_name,
        mobileNumber: inserted.mobile_number,
        totalAmount: inserted.total_amount,
        items: inserted.items,
        status: inserted.status,
        created_at: inserted.created_at
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/rents/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { status, customerName, mobileNumber, totalAmount, items } = req.body;
    
    // Build update object based on what's provided
    const updateData = {};
    if (status !== undefined) updateData.status = status;
    if (customerName !== undefined) updateData.customer_name = customerName;
    if (mobileNumber !== undefined) updateData.mobile_number = mobileNumber;
    if (totalAmount !== undefined) updateData.total_amount = totalAmount;
    if (items !== undefined) updateData.items = items;

    const { data, error } = await supabase.from('rents').update(updateData).eq('id', id).select();
    
    if (error) throw error;
    if (!data || data.length === 0) return res.status(404).json({ error: 'Rent not found' });

    const updated = data[0];
    res.json({ 
      success: true, 
      data: {
        id: updated.id,
        customerName: updated.customer_name,
        mobileNumber: updated.mobile_number,
        totalAmount: updated.total_amount,
        items: updated.items,
        status: updated.status,
        created_at: updated.created_at
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/rents/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { error } = await supabase.from('rents').delete().eq('id', id);
    
    if (error) throw error;
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==================== BUNDLE DISCOUNTS ENDPOINTS (LOCAL JSON) ====================
const bundleDiscountsPath = path.join(process.cwd(), 'bundleDiscounts.json');

app.get('/api/bundle-discounts', async (req, res) => {
  const defaultDisc = [{ minGames: 3, discountPercentage: 10 }, { minGames: 5, discountPercentage: 20 }];
  res.json(await getSetting('bundleDiscounts', defaultDisc, bundleDiscountsPath));
});

app.put('/api/bundle-discounts', async (req, res) => {
  try { 
    await setSetting('bundleDiscounts', req.body, bundleDiscountsPath); 
    res.json({success:true, data: req.body}); 
  } catch(e) { 
    res.status(500).json({error:e.message}); 
  }
});

// ==================== STEAM API INTEGRATION (PROXY) ====================

// GET /api/games/search?q=Elden+Ring
app.get("/api/games/search", async (req, res) => {
  try {
    const { q } = req.query;
    if (!q || typeof q !== 'string') {
      return res.status(400).json({ error: "Query parameter 'q' is required" });
    }

    const response = await fetch(
      `https://store.steampowered.com/api/storesearch/?term=${encodeURIComponent(q)}&l=english&cc=US`
    );
    const data = await response.json();

    if (data && data.items) {
      const games = data.items.map(item => ({
        steam_app_id: item.id,
        title: item.name,
        cover_image_url: item.tiny_image,
        header_image_url: `https://cdn.akamai.steamstatic.com/steam/apps/${item.id}/header.jpg`,
        library_image_url: `https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/${item.id}/library_600x900_2x.jpg`,
      }));
      return res.json({ games });
    }

    res.json({ games: [] });
  } catch (error) {
    console.error("Error searching games:", error);
    res.status(500).json({ error: "Failed to search games" });
  }
});

// GET /api/games/details/:appid
app.get("/api/games/details/:appid", async (req, res) => {
  try {
    const { appid } = req.params;
    const response = await fetch(
      `https://store.steampowered.com/api/appdetails?appids=${appid}&l=english`,
      {
        headers: {
          // Bypass Steam's age gate for M-rated games like God of War
          Cookie: "birthtime=283993201; lastagecheckage=1-January-1979; mature_content=1"
        }
      }
    );
    let data;
    const text = await response.text();
    try {
      data = JSON.parse(text);
    } catch (e) {
      console.log('Steam did not return JSON:', text.substring(0, 100));
    }
    
    // Steam sometimes redirects appids (e.g. 1020790 -> 2674900)
    // Always use the first key returned by Steam instead of trusting the requested appid
    const returnedAppId = data ? Object.keys(data)[0] : null;
    
    if (data && returnedAppId && data[returnedAppId].success) {
      return res.json(data[returnedAppId].data);
    } else {
      console.log('Steam failed:', data ? (returnedAppId ? 'success is false' : 'appid missing') : 'no data');
    }
    
    res.status(404).json({ error: "Game details not found" });
  } catch (error) {
    console.error("Error fetching game details:", error);
    res.status(500).json({ error: "Failed to fetch game details" });
  }
});

// ==================== GLOBAL TAG COLORS ENDPOINTS ====================
const globalTagColorsPath = path.join(process.cwd(), 'globalTagColors.json');

app.get('/api/settings/global-tag-colors', async (req, res) => {
  res.json(await getSetting('globalTagColors', {}, globalTagColorsPath));
});

app.put('/api/settings/global-tag-colors', async (req, res) => {
  try {
    await setSetting('globalTagColors', req.body, globalTagColorsPath);
    res.json({success:true, data: req.body});
  } catch(e) {
    res.status(500).json({error:e.message});
  }
});

// ==================== CUSTOM GENRES ENDPOINTS ====================
const customGenresPath = path.join(process.cwd(), 'customGenres.json');

function sanitizeGenreList(list) {
  if (!Array.isArray(list)) return [];
  const seen = new Set();
  const out = [];
  for (const raw of list) {
    const g = String(raw || '').trim().slice(0, 40);
    if (!g) continue;
    const key = g.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      out.push(g);
    }
  }
  return out;
}

app.get('/api/settings/genres', async (req, res) => {
  try {
    const genres = await getSetting('customGenres', [], customGenresPath);
    res.json(sanitizeGenreList(genres));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/settings/genres', async (req, res) => {
  try {
    const cleaned = sanitizeGenreList(req.body?.genres ?? req.body);
    await setSetting('customGenres', cleaned, customGenresPath);
    res.json({ success: true, data: cleaned });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==================== PS PLUS PRICING ENDPOINTS ====================
const psPlusPricingPath = path.join(process.cwd(), 'psPlusPricing.json');
const DEFAULT_PS_PLUS_PRICING = {
  extra: {
    storePrice3m: 2599,
    storePrice12m: 8709,
    ps5Primary3m: 1800,
    ps5Primary12m: 5499,
    ps5Secondary3m: 1500,
    ps5Secondary12m: 4499,
    ps4Primary3m: 1100,
    ps4Primary12m: 2499,
  },
  deluxe: {
    storePrice3m: 2989,
    storePrice12m: 9879,
    ps5Primary3m: 1999,
    ps5Primary12m: 5999,
    ps5Secondary3m: 1700,
    ps5Secondary12m: 4999,
    ps4Primary3m: 1200,
    ps4Primary12m: 2999,
  },
};

function sanitizePsPlusTier(raw, fallback) {
  const keys = [
    'storePrice3m',
    'storePrice12m',
    'ps5Primary3m',
    'ps5Primary12m',
    'ps5Secondary3m',
    'ps5Secondary12m',
    'ps4Primary3m',
    'ps4Primary12m',
  ];
  const out = {};
  for (const k of keys) {
    const n = Number(raw?.[k]);
    out[k] = Number.isFinite(n) && n >= 0 ? Math.round(n) : fallback[k];
  }
  return out;
}

app.get('/api/settings/ps-plus', async (req, res) => {
  try {
    const stored = await getSetting('psPlusPricing', DEFAULT_PS_PLUS_PRICING, psPlusPricingPath);
    res.json({
      extra: sanitizePsPlusTier(stored?.extra, DEFAULT_PS_PLUS_PRICING.extra),
      deluxe: sanitizePsPlusTier(stored?.deluxe, DEFAULT_PS_PLUS_PRICING.deluxe),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/settings/ps-plus', async (req, res) => {
  try {
    const next = {
      extra: sanitizePsPlusTier(req.body?.extra, DEFAULT_PS_PLUS_PRICING.extra),
      deluxe: sanitizePsPlusTier(req.body?.deluxe, DEFAULT_PS_PLUS_PRICING.deluxe),
    };
    await setSetting('psPlusPricing', next, psPlusPricingPath);
    res.json({ success: true, data: next });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==================== REAL-TIME GOOGLE SHEET AVAILABILITY PROXY ====================
const SHEET_CSV_URL = 'https://docs.google.com/spreadsheets/d/1sV6pvKggzLc5IZWYsIvSv8N40DWWdhKj-PiPlgMDx40/export?format=csv&gid=0';
let cachedSheetCsv = null;
let sheetCacheTime = 0;
const SHEET_CACHE_DURATION = 60 * 1000; // 1 minute cache for real-time availability

app.get('/api/sheet-availability', async (req, res) => {
  try {
    const forceRefresh = req.query.refresh === 'true';
    if (!forceRefresh && cachedSheetCsv && Date.now() - sheetCacheTime < SHEET_CACHE_DURATION) {
      return res.json({ csv: cachedSheetCsv, updatedAt: new Date(sheetCacheTime).toISOString(), cached: true });
    }

    const response = await fetch(SHEET_CSV_URL);
    if (!response.ok) {
      throw new Error(`Google Sheet fetch failed with status ${response.status}`);
    }
    const csv = await response.text();
    cachedSheetCsv = csv;
    sheetCacheTime = Date.now();
    res.json({ csv, updatedAt: new Date(sheetCacheTime).toISOString(), cached: false });
  } catch (err) {
    if (cachedSheetCsv) {
      return res.json({ csv: cachedSheetCsv, updatedAt: new Date(sheetCacheTime).toISOString(), cached: true, stale: true });
    }
    res.status(500).json({ error: err.message });
  }
});

// ==================== CUSTOMER REVIEWS ENDPOINTS ====================
const reviewsPath = path.join(process.cwd(), 'reviews.json');

// RATE LIMITER: Protect reviews endpoint from spam
const reviewLimiter = rateLimit({
  windowMs: 5 * 60 * 1000, // 5 minute window
  max: 10,
  message: { error: 'Too many reviews submitted. Please try again in a few minutes.' },
  standardHeaders: true,
  legacyHeaders: false,
});

app.get('/api/reviews', async (req, res) => {
  try {
    const reviews = await getSetting('customerReviews', [], reviewsPath);
    res.json(Array.isArray(reviews) ? reviews : []);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/reviews', reviewLimiter, async (req, res) => {
  try {
    const { name, rating, comment, photoBase64 } = req.body;
    const trimmedName = String(name || '').trim();
    const trimmedComment = String(comment || '').trim();
    const numericRating = Math.min(5, Math.max(1, Math.round(Number(rating) || 5)));

    if (!trimmedName || !trimmedComment) {
      return res.status(400).json({ error: 'Name and review text are required.' });
    }

    let photoUrl = '';
    if (photoBase64 && typeof photoBase64 === 'string' && photoBase64.startsWith('data:image/')) {
      const mimeMatch = photoBase64.match(/^data:image\/(jpeg|jpg|png|webp);base64,/i);
      if (!mimeMatch) {
        return res.status(400).json({ error: 'Unsupported photo format. Use JPG, PNG, or WEBP.' });
      }
      const ext = mimeMatch[1].toLowerCase() === 'jpg' ? 'jpeg' : mimeMatch[1].toLowerCase();
      const base64Data = Buffer.from(photoBase64.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, ''), 'base64');
      if (base64Data.length > 3 * 1024 * 1024) {
        return res.status(400).json({ error: 'Photo is too large after compression (max 3 MB).' });
      }
      const fileName = `review-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
      const { error: uploadErr } = await supabase.storage
        .from('covers')
        .upload(fileName, base64Data, { contentType: `image/${ext}`, upsert: true });
      if (uploadErr) {
        return res.status(500).json({ error: `Failed to upload review photo: ${uploadErr.message}` });
      }
      const { data: publicURLData } = supabase.storage.from('covers').getPublicUrl(fileName);
      if (publicURLData?.publicUrl) {
        photoUrl = publicURLData.publicUrl;
      }
    }

    const existing = await getSetting('customerReviews', [], reviewsPath);
    const list = Array.isArray(existing) ? existing : [];
    const newReview = {
      id: `rev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: trimmedName.slice(0, 80),
      rating: numericRating,
      comment: trimmedComment.slice(0, 1500),
      photoUrl: photoUrl || undefined,
      createdAt: new Date().toISOString(),
    };
    const updated = [newReview, ...list];
    await setSetting('customerReviews', updated, reviewsPath);
    res.json({ success: true, review: newReview, reviews: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/reviews/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await getSetting('customerReviews', [], reviewsPath);
    const list = Array.isArray(existing) ? existing : [];
    const target = list.find((r) => r.id === id);
    if (!target) {
      return res.status(404).json({ error: 'Review not found.' });
    }

    // Best-effort cleanup of uploaded review image from Supabase Storage
    if (target.photoUrl && typeof target.photoUrl === 'string' && target.photoUrl.includes('/covers/review-')) {
      const fileName = target.photoUrl.split('/covers/')[1]?.split('?')[0];
      if (fileName) {
        await supabase.storage.from('covers').remove([fileName]).catch(() => {});
      }
    }

    const updated = list.filter((r) => r.id !== id);
    await setSetting('customerReviews', updated, reviewsPath);
    res.json({ success: true, reviews: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});