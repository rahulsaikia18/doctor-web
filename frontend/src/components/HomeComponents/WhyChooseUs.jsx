import React from "react";
import {
  Award,
  Shield,
  Clock,
  CheckCircle,
  Users,
  Building,
  MapPin,
  Microscope,
} from "lucide-react";

function WhyChooseUs() {
  const features = [
    {
      id: 1,
      icon: <Award className="h-7 w-7 text-blue-900" />,
      title: "NABL Accredited Labs",
      description: "Follows all protocols as per NABL & CAP Guidelines",
    },
    {
      id: 2,
      icon: <Shield className="h-7 w-7 text-blue-900" />,
      title: "Trusted by Leading Doctors",
      description: "Qualified Pathologist at each lab",
    },
    {
      id: 3,
      icon: <Clock className="h-7 w-7 text-blue-900" />,
      title: "Shortest Reporting Time",
      description: "Ownership and Innovation",
    },
    {
      id: 4,
      icon: <CheckCircle className="h-7 w-7 text-blue-900" />,
      title: "Accurate Test Reports",
      description: "Quality checks by Quality Assurance Team",
    },
    {
      id: 5,
      icon: <Users className="h-7 w-7 text-blue-900" />,
      title: "1 Crore+ Satisfied Customers",
      description: "Making superior quality diagnostics services",
    },
    {
      id: 6,
      icon: <Building className="h-7 w-7 text-blue-900" />,
      title: "100+ Labs",
      description: "Large Network Labs in all major cities",
    },
    {
      id: 7,
      icon: <MapPin className="h-7 w-7 text-blue-900" />,
      title: "3000+ Collection Centres",
      description: "Expanding Our reach and counting",
    },
    {
      id: 8,
      icon: <Microscope className="h-7 w-7 text-blue-900" />,
      title: "Scientific Orientation",
      description: "MD Doctors & State-of-the-Art Machines",
    },
  ];

  return (
    <section className="py-12 bg-gradient-to-b from-gray-50 to-white relative overflow-hidden">
      {/* Background Square Pattern */}
      <div className="absolute inset-0 opacity-[0.03]">
        {/* Grid of squares */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `
            linear-gradient(to right, #1e3a8a 1px, transparent 1px),
            linear-gradient(to bottom, #1e3a8a 1px, transparent 1px)
          `,
            backgroundSize: "40px 40px",
          }}
        ></div>

        {/* Floating squares */}
        <div className="absolute top-1/4 left-1/4 w-32 h-32 border border-gray-300/20 rounded-lg transform -translate-x-16 -translate-y-16"></div>
        <div className="absolute top-3/4 right-1/4 w-24 h-24 border border-gray-300/20 rounded-lg transform translate-x-12 translate-y-12"></div>
        <div className="absolute bottom-1/4 left-3/4 w-20 h-20 border border-gray-300/20 rounded-lg transform -translate-x-10 translate-y-10"></div>
      </div>

      <div className="container mx-auto px-4 relative z-10">
        {/* Header */}
        <div className="text-center mb-10">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3">
            Why Choose <span className="text-blue-900">Dupleix Diagnostic Center</span>
          </h2>
          <p className="text-gray-600 text-sm max-w-2xl mx-auto">
            Delivering excellence in diagnostic healthcare services nationwide
          </p>
        </div>

        {/* Features Grid - 3 cards per line on mobile */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {features.map((feature) => (
            <div
              key={feature.id}
              className="group bg-white/80 backdrop-blur-sm rounded-lg border border-gray-200/50 hover:border-blue-900/30 transition-all duration-300 hover:shadow-md hover:-translate-y-1"
            >
              <div className="p-4 h-full flex flex-col">
                {/* Icon with gray low opacity background */}
                <div className="mb-3">
                  <div className="w-12 h-12 rounded-lg bg-gray-100/50 flex items-center justify-center group-hover:bg-blue-50/50 transition-colors duration-300">
                    <div className="relative">
                      {feature.icon}
                      <div className="absolute -inset-2 bg-blue-900/5 rounded-full"></div>
                    </div>
                  </div>
                </div>

                {/* Title */}
                <h3 className="text-sm font-semibold text-gray-900 mb-2 group-hover:text-blue-900 transition-colors duration-300 line-clamp-2">
                  {feature.title}
                </h3>

                {/* Description */}
                <p className="text-xs text-gray-600 leading-relaxed flex-1">
                  {feature.description}
                </p>

                {/* Bottom indicator */}
                <div className="mt-3 pt-3 border-t border-gray-100 group-hover:border-blue-900/20 transition-colors duration-300">
                  <div className="flex items-center justify-between">
                    <div className="text-xs font-medium text-blue-900/60">
                      0{feature.id}
                    </div>
                    <div className="w-2 h-2 rounded-full bg-blue-900/30 group-hover:bg-blue-900 transition-colors duration-300"></div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default WhyChooseUs;
