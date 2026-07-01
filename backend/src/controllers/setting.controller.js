const Setting = require('../models/setting.model');

// Get all settings or a specific setting by key
exports.getSettings = async (req, res) => {
  try {
    const { key } = req.query;
    if (key) {
      const setting = await Setting.findOne({ key });
      return res.status(200).json({ success: true, data: setting ? setting.value : null });
    }
    const settings = await Setting.find({});
    const settingsObj = {};
    settings.forEach(s => {
      settingsObj[s.key] = s.value;
    });
    res.status(200).json({ success: true, data: settingsObj });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Create or update a setting
exports.updateSetting = async (req, res) => {
  try {
    const { key, value } = req.body;
    if (!key) {
      return res.status(400).json({ success: false, message: 'Key is required' });
    }
    
    const setting = await Setting.findOneAndUpdate(
      { key },
      { value },
      { new: true, upsert: true }
    );
    
    res.status(200).json({ success: true, data: setting });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update multiple settings at once
exports.updateMultipleSettings = async (req, res) => {
  try {
    const settings = req.body; // Expecting an object of key-value pairs
    if (!settings || typeof settings !== 'object') {
      return res.status(400).json({ success: false, message: 'Invalid payload' });
    }

    const updates = Object.entries(settings).map(([key, value]) => {
      return Setting.findOneAndUpdate({ key }, { value }, { new: true, upsert: true });
    });

    await Promise.all(updates);
    res.status(200).json({ success: true, message: 'Settings updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
