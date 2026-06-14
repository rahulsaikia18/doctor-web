const Organ = require('../models/organ.model');
const fs = require('fs');
const path = require('path');

const getImageUrl = (req, filename) => {
  if (!filename) return '';
  if (filename.startsWith('http')) return filename;
  if (!filename.startsWith('/')) {
    return `${req.protocol}://${req.get('host')}/uploads/organs/${filename}`;
  }
  return `${req.protocol}://${req.get('host')}${filename}`;
};

// Get all organs (Admin)
exports.getAllOrgansAdmin = async (req, res) => {
  try {
    const organs = await Organ.find().sort({ createdAt: -1 });
    const mapped = organs.map(o => ({
      ...o.toObject(),
      image: getImageUrl(req, o.image)
    }));
    res.status(200).json({ success: true, organs: mapped });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server Error', error: error.message });
  }
};

// Get active organs (Public)
exports.getAllOrgansPublic = async (req, res) => {
  try {
    const organs = await Organ.find({ isActive: true }).sort({ name: 1 });
    const mapped = organs.map(o => ({
      ...o.toObject(),
      image: getImageUrl(req, o.image)
    }));
    res.status(200).json({ success: true, organs: mapped });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server Error', error: error.message });
  }
};

// Add new organ (Admin)
exports.addOrgan = async (req, res) => {
  try {
    const { name, isActive } = req.body;
    let image = '';

    if (req.file) {
      image = `/uploads/organs/${req.file.filename}`;
    }

    const organ = await Organ.create({
      name,
      isActive: isActive !== undefined ? isActive : true,
      image
    });

    res.status(201).json({
      success: true,
      organ: { ...organ.toObject(), image: getImageUrl(req, organ.image) },
      message: 'Organ added successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server Error', error: error.message });
  }
};

// Update organ (Admin)
exports.updateOrgan = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, isActive } = req.body;
    
    let organ = await Organ.findById(id);
    if (!organ) {
      return res.status(404).json({ success: false, message: 'Organ not found' });
    }

    const updateData = { name };
    if (isActive !== undefined) updateData.isActive = isActive;

    if (req.file) {
      // Delete old image
      if (organ.image) {
        const imagePath = path.join(__dirname, '../../uploads', organ.image.replace('/uploads/', ''));
        if (fs.existsSync(imagePath)) {
          fs.unlinkSync(imagePath);
        }
      }
      updateData.image = `/uploads/organs/${req.file.filename}`;
    }

    organ = await Organ.findByIdAndUpdate(id, updateData, { new: true });
    res.status(200).json({
      success: true,
      organ: { ...organ.toObject(), image: getImageUrl(req, organ.image) },
      message: 'Organ updated successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server Error', error: error.message });
  }
};

// Delete organ (Admin)
exports.deleteOrgan = async (req, res) => {
  try {
    const { id } = req.params;
    const organ = await Organ.findById(id);
    if (!organ) {
      return res.status(404).json({ success: false, message: 'Organ not found' });
    }

    if (organ.image) {
      const imagePath = path.join(__dirname, '../../uploads', organ.image.replace('/uploads/', ''));
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }

    await organ.deleteOne();
    res.status(200).json({ success: true, message: 'Organ deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server Error', error: error.message });
  }
};
