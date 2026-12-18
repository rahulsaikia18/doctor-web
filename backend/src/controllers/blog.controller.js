const Blog = require('../models/blog.model');
const fs = require('fs');
const path = require('path');
const { pickFields } = require('../utils/queryHelpers');

const ALLOWED_BLOG_FIELDS = ['title', 'description', 'slug', 'content', 'summary', 'author', 'category', 'tags', 'isActive'];

exports.createBlog = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload a blog image' });
    }

    const blogData = {
      ...pickFields(req.body, ALLOWED_BLOG_FIELDS),
      imageUrl: `/uploads/blogs/${req.file.filename}`
    };

    if (blogData.isActive !== undefined) {
      blogData.isActive = blogData.isActive === 'true' || blogData.isActive === true;
    }

    const blog = new Blog(blogData);
    await blog.save();

    res.status(201).json({ success: true, data: blog });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getAllBlogsAdmin = async (req, res) => {
  try {
    const blogs = await Blog.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: blogs });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateBlog = async (req, res) => {
  try {
    let updateData = pickFields(req.body, ALLOWED_BLOG_FIELDS);

    if (updateData.isActive !== undefined) {
      updateData.isActive = updateData.isActive === 'true' || updateData.isActive === true;
    }

    if (req.file) {
      updateData.imageUrl = `/uploads/blogs/${req.file.filename}`;

      const oldBlog = await Blog.findById(req.params.id);
      if (oldBlog && oldBlog.imageUrl) {
        const oldImagePath = path.join(__dirname, '../..', oldBlog.imageUrl);
        if (fs.existsSync(oldImagePath)) {
          fs.unlinkSync(oldImagePath);
        }
      }
    }

    const blog = await Blog.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true
    });

    if (!blog) {
      return res.status(404).json({ success: false, message: 'Blog not found' });
    }

    res.status(200).json({ success: true, data: blog });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.deleteBlog = async (req, res) => {
  try {
    const blog = await Blog.findByIdAndDelete(req.params.id);
    if (!blog) {
      return res.status(404).json({ success: false, message: 'Blog not found' });
    }

    if (blog.imageUrl) {
      const imagePath = path.join(__dirname, '../..', blog.imageUrl);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }

    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getAllBlogs = async (req, res) => {
  try {
    const blogs = await Blog.find({ isActive: true }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: blogs.length, data: blogs });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getBlogById = async (req, res) => {
  try {
    const blog = await Blog.findOne({ _id: req.params.id, isActive: true });
    if (!blog) {
      return res.status(404).json({ success: false, message: 'Blog not found' });
    }
    res.status(200).json({ success: true, data: blog });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
