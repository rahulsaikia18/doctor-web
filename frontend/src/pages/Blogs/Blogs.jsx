import React, { useState, useEffect } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { Calendar, ArrowRight } from "lucide-react";
import { AppUrl } from "../../lib/AppUrl";
import Layout from "../../Layout/Layout";

const Blogs = () => {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const response = await axios.get(`${AppUrl}/api/public/blogs`);
        if (response.data.success) {
          setBlogs(response.data.data);
        }
      } catch (error) {
        console.error("Error fetching blogs:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchBlogs();
  }, []);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const truncateText = (text, maxLength = 150) => {
    if (!text) return "";
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + "...";
  };

  return (
    <Layout>
      <div className="min-h-screen bg-white">
        {/* Hero Section */}
      <div className="bg-white py-20 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 tracking-tight mb-4">
            Insights & <span className="text-blue-600">Stories</span>
          </h1>
          <p className="max-w-2xl mx-auto text-lg text-gray-500 font-medium">
            Discover our latest articles, health tips, and updates from the world of medical diagnostics.
          </p>
        </div>
      </div>

      {/* Blog Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
          </div>
        ) : blogs.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-xl text-gray-500">No articles published yet. Check back soon.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {blogs.map((blog) => (
              <div 
                key={blog._id} 
                className="group flex flex-col bg-white rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] border border-transparent hover:border-gray-100"
              >
                <Link to={`/blog/${blog._id}`} className="block relative aspect-[4/3] overflow-hidden">
                  <div className="absolute inset-0 bg-gray-100 animate-pulse" /> {/* Placeholder while loading */}
                  <img
                    src={`${AppUrl}${blog.imageUrl}`}
                    alt={blog.title}
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                </Link>
                
                <div className="flex flex-col flex-1 p-6">
                  <div className="flex items-center text-sm text-gray-500 mb-3 font-medium">
                    <Calendar className="w-4 h-4 mr-1.5" />
                    {formatDate(blog.createdAt)}
                  </div>
                  
                  <Link to={`/blog/${blog._id}`} className="block mb-3">
                    <h3 className="text-xl font-bold text-gray-900 leading-tight group-hover:text-blue-600 transition-colors">
                      {blog.title}
                    </h3>
                  </Link>
                  
                  <p className="text-gray-600 leading-relaxed mb-6 flex-1">
                    {truncateText(blog.description)}
                  </p>
                  
                  <Link 
                    to={`/blog/${blog._id}`} 
                    className="inline-flex items-center text-blue-600 font-semibold group/link"
                  >
                    Read Article
                    <ArrowRight className="w-4 h-4 ml-1.5 transform transition-transform group-hover/link:translate-x-1" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
    </Layout>
  );
};

export default Blogs;
