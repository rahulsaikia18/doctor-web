import React from 'react';
import { 
  ShoppingBag, 
  MapPin, 
  Users, 
  Download,
  TrendingUp,
  Plus,
  FileDown,
  UserPlus,
  Home
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

function Dashboard() {
  const navigate = useNavigate();
  
  // Sample data
  const stats = [
    {
      id: 1,
      title: 'Total Orders',
      value: '0',
      icon: ShoppingBag,
      bgColor: 'bg-yellow-500',
      textColor: 'text-gray-900',
      borderColor: 'border-yellow-400',
      description: 'Pending orders'
    },
    {
      id: 2,
      title: 'Total Address',
      value: '0',
      icon: MapPin,
      bgColor: 'bg-blue-900',
      textColor: 'text-white',
      borderColor: 'border-blue-700',
      description: 'Saved addresses'
    },
    {
      id: 3,
      title: 'Total Patient',
      value: '0',
      icon: Users,
      bgColor: 'bg-blue-900',
      textColor: 'text-white',
      borderColor: 'border-blue-700',
      description: 'Registered patients'
    },
    {
      id: 4,
      title: 'Reports',
      value: '0',
      icon: Download,
      bgColor: 'bg-blue-900',
      textColor: 'text-white',
      borderColor: 'border-blue-700',
      description: 'Downloaded reports'
    }
  ];

  // Quick Actions with navigation
  const quickActions = [
    {
      id: 1,
      title: 'Place New Order',
      icon: Plus,
      bgColor: 'bg-blue-600 hover:bg-blue-700',
      textColor: 'text-white',
      onClick: () => navigate('/orders')
    },
    {
      id: 2,
      title: 'Download Report',
      icon: FileDown,
      bgColor: 'bg-gray-100 hover:bg-gray-200',
      textColor: 'text-gray-800',
      onClick: () => navigate('/reports')
    },
    {
      id: 3,
      title: 'Add Patient',
      icon: UserPlus,
      bgColor: 'bg-gray-100 hover:bg-gray-200',
      textColor: 'text-gray-800',
      onClick: () => navigate('/members')
    },
    {
      id: 4,
      title: 'Add Address',
      icon: Home,
      bgColor: 'bg-gray-100 hover:bg-gray-200',
      textColor: 'text-gray-800',
      onClick: () => navigate('/address')
    }
  ];

  return (
    <div className="p-4 lg:p-6">
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-2xl lg:text-3xl font-bold text-gray-800">Dashboard Overview</h1>
        <p className="text-gray-600 mt-2">Welcome to your dashboard</p>
      </div>

      {/* Stats Grid - Only 4 boxes as requested */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.id}
              className={`
                ${stat.bgColor} ${stat.textColor}
                rounded-xl p-6
                border ${stat.borderColor}
                shadow-lg
                transform transition-transform duration-200
                hover:scale-[1.02]
              `}
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-lg ${
                  stat.id === 1 
                    ? 'bg-yellow-400/20' 
                    : 'bg-white/10'
                }`}>
                  <Icon size={24} className={stat.id === 1 ? 'text-yellow-800' : 'text-white'} />
                </div>
                <div className="text-right">
                  <div className="flex items-center space-x-1">
                    <TrendingUp size={16} className={stat.id === 1 ? 'text-yellow-800' : 'text-white/80'} />
                    <span className={`text-sm ${stat.id === 1 ? 'text-yellow-800' : 'text-white/80'}`}>0%</span>
                  </div>
                </div>
              </div>
              
              <div>
                <h3 className="text-lg font-semibold mb-1">{stat.title}</h3>
                <div className="flex items-end justify-between">
                  <div>
                    <p className="text-3xl font-bold">{stat.value}</p>
                    <p className={`text-sm mt-2 ${stat.id === 1 ? 'text-yellow-900/80' : 'text-white/80'}`}>
                      {stat.description}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Actions Section */}
      <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-200">
        <h2 className="text-xl font-bold text-gray-800 mb-6">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.id}
                onClick={action.onClick}
                className={`
                  ${action.bgColor} ${action.textColor}
                  rounded-lg p-4
                  border border-gray-300
                  flex flex-col items-center justify-center
                  transition-all duration-200
                  transform hover:scale-[1.02]
                  min-h-[120px]
                `}
              >
                <div className="mb-3">
                  <Icon size={28} />
                </div>
                <span className="font-medium text-center">{action.title}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Empty State Message */}
      <div className="mt-8 text-center p-6">
        <p className="text-gray-600">
          Start by placing your first order or adding patients to see more data here.
        </p>
      </div>
    </div>
  );
}

export default Dashboard;