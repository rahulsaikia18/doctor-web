import React, { useState, useEffect } from "react";
import axios from "axios";
import { useParams, Link } from "react-router-dom";
import { Calendar, ArrowLeft } from "lucide-react";
import { AppUrl } from "../../lib/AppUrl";

const BlogDetails = () => {
  const { id } = useParams();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        const response = await axios.get(`${AppUrl}/api/public/blogs/${id}`);
        if (response.data.success) {
          setBlog(response.data.data);
        }
      } catch (error) {
        console.error("Error fetching blog details:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchBlog();
  }, [id]);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex justify-Centre items-Centre">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="min-h-screen bg-white flex flex-col justify-Centre items-Centre pt-20">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Article Not Found</h2>
        <Link to="/blogs" className="text-blue-600 hover:text-blue-800 flex items-Centre">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Blogs
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white pb-20">
      {/* Article Header & Hero Image */}
      <div className="w-full">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12 text-Centre">
          <Link to="/blogs" className="inline-flex items-Centre text-sm font-semibold text-blue-600 hover:text-blue-800 mb-8 transition-colors">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to all articles
          </Link>
          
          <div className="flex items-Centre justify-Centre text-sm text-gray-500 mb-4 font-medium uppercase tracking-wide">
            <Calendar className="w-4 h-4 mr-2" />
            {formatDate(blog.createdAt)}
          </div>
          
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-gray-900 leading-tight mb-8">
            {blog.title}
          </h1>
        </div>

        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="aspect-[21/9] w-full rounded-3xl overflow-hidden shadow-xl mb-16 relative">
            <img
              src={`${AppUrl}${blog.imageUrl}`}
              alt={blog.title}
              className="absolute inset-0 w-full h-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* Article Content */}
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="prose prose-lg prose-blue max-w-none text-gray-700 leading-relaxed space-y-6">
          {/* If the description contains newlines, render them nicely */}
          {blog.description.split('\n').map((paragraph, idx) => (
            <p key={idx} className="text-[1.125rem]">
              {paragraph}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
};

export default BlogDetails;
