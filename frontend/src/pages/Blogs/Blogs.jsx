import React, { useState, useEffect } from "react";
import axios from "axios";
import { Calendar } from "lucide-react";
import { AppUrl } from "../../lib/AppUrl";
import Layout from "../../Layout/Layout";

const Blogs = () => {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedBlogs, setExpandedBlogs] = useState({});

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

  const toggleExpand = (blogId) => {
    setExpandedBlogs((prev) => ({
      ...prev,
      [blogId]: !prev[blogId],
    }));
  };

  const formatDate = (dateString) => {
    const options = { day: "numeric", month: "short", year: "numeric" };
    const date = new Date(dateString);
    const formatted = date.toLocaleDateString("en-US", options);
    const day = date.getDate();
    const nth = (d) => {
      if (d > 3 && d < 21) return "th";
      switch (d % 10) {
        case 1:  return "st";
        case 2:  return "nd";
        case 3:  return "rd";
        default: return "th";
      }
    };
    return `${day}${nth(day)} ${formatted.split(" ")[0]} ${formatted.split(" ")[2]}`;
  };

  return (
    <Layout>
      <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold text-red-600 mb-8">Latest Blogs</h1>

          {loading ? (
            <div className="flex justify-center items-center h-40">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : blogs.length === 0 ? (
            <p className="text-gray-600">No blogs published yet. Check back later.</p>
          ) : (
            <div className="space-y-6">
              {blogs.map((blog) => (
                <div key={blog._id} className="bg-white rounded-lg shadow border border-gray-200 p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h2 className="text-2xl font-bold text-[#0A2540] mb-3">{blog.title}</h2>
                      <div className="flex flex-col space-y-2 text-gray-600 mb-4">
                        <div className="flex items-center">
                          <Calendar className="w-5 h-5 text-red-500 mr-2" />
                          <span>Published on: {formatDate(blog.createdAt)}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {blog.imageUrl && (
                    <div className="mb-6 rounded-lg overflow-hidden max-w-xl">
                      <img
                        src={`${AppUrl}${blog.imageUrl}`}
                        alt={blog.title}
                        className="w-full h-auto object-cover max-h-80"
                      />
                    </div>
                  )}

                  {expandedBlogs[blog._id] ? (
                    <div className="mt-4 border-t pt-4">
                      <div className="text-gray-600 whitespace-pre-wrap">
                        {blog.description}
                      </div>
                    </div>
                  ) : (
                    <div className="text-gray-600 line-clamp-3 overflow-hidden">
                      {blog.description}
                    </div>
                  )}

                  <div className="mt-4 pt-4 flex justify-start">
                    <button
                      onClick={() => toggleExpand(blog._id)}
                      className="bg-teal-400 hover:bg-teal-500 text-white px-4 py-1.5 rounded-full text-sm font-medium transition"
                    >
                      {expandedBlogs[blog._id] ? "View Less" : "View More"}
                    </button>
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
