import Header from '@/components/Header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Target,
  Eye,
  Zap,
  Users,
  Shield,
  Heart,
  Stethoscope,
  Globe,
} from 'lucide-react';

export default function About() {
  const features = [
    {
      icon: Stethoscope,
      title: 'Medical Intelligence',
      description: 'Advanced AI-powered health assistance and medical guidance.',
    },
    {
      icon: Shield,
      title: 'Privacy First',
      description: 'Your health data is protected with enterprise-grade security.',
    },
    {
      icon: Users,
      title: 'Community Care',
      description: 'Connect with others and build supportive health communities.',
    },
    {
      icon: Globe,
      title: 'Global Accessibility',
      description: 'Access your health information from anywhere in the world.',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-teal-50">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <div className="flex justify-center mb-8">
            <div className="bg-gradient-to-r from-blue-500 to-teal-500 p-4 rounded-full shadow-lg">
              <Heart className="h-12 w-12 text-white" />
            </div>
          </div>
          
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            About <span className="bg-gradient-to-r from-blue-600 to-teal-600 bg-clip-text text-transparent">
              MedAI Navigator
            </span>
          </h1>
          
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            We're revolutionizing healthcare management by making it accessible, intelligent, 
            and community-driven through the power of artificial intelligence.
          </p>
        </div>

        {/* Mission Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-20">
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <div className="bg-gradient-to-r from-blue-500 to-teal-500 p-3 rounded-lg w-fit">
                <Target className="h-8 w-8 text-white" />
              </div>
              <CardTitle className="text-2xl">Our Mission</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 text-lg leading-relaxed">
                To democratize healthcare by providing intelligent, accessible, and user-friendly 
                tools that empower individuals to take control of their health journey. We believe 
                everyone deserves access to quality healthcare management, regardless of their 
                location or economic status.
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg">
            <CardHeader>
              <div className="bg-gradient-to-r from-purple-500 to-pink-500 p-3 rounded-lg w-fit">
                <Eye className="h-8 w-8 text-white" />
              </div>
              <CardTitle className="text-2xl">Our Vision</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 text-lg leading-relaxed">
                To create a world where technology seamlessly integrates with healthcare, 
                making medical management effortless and creating connected communities that 
                support each other's health and wellbeing. We envision a future where AI 
                assists in preventive care and early detection.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Features Grid */}
        <div className="mb-20">
          <h2 className="text-3xl md:text-4xl font-bold text-center text-gray-900 mb-12">
            What Makes Us Different
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <Card key={index} className="text-center border-0 shadow-md hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="bg-gradient-to-r from-blue-500 to-teal-500 p-4 rounded-full w-fit mx-auto">
                      <Icon className="h-8 w-8 text-white" />
                    </div>
                    <CardTitle className="text-lg">{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600">{feature.description}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Technology Section */}
        <Card className="mb-20 border-0 shadow-lg bg-gradient-to-r from-blue-500 to-teal-500 text-white">
          <CardHeader className="text-center">
            <div className="bg-white/20 p-3 rounded-lg w-fit mx-auto">
              <Zap className="h-8 w-8 text-white" />
            </div>
            <CardTitle className="text-2xl md:text-3xl">Powered by Advanced Technology</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center max-w-3xl mx-auto">
              <p className="text-blue-100 text-lg leading-relaxed mb-8">
                Our platform leverages cutting-edge artificial intelligence, machine learning, 
                and modern web technologies to provide you with the most intuitive and powerful 
                health management experience possible.
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white/10 p-6 rounded-lg">
                  <h3 className="font-semibold text-lg mb-2">AI-Powered Chat</h3>
                  <p className="text-blue-100">Intelligent responses for all your health queries</p>
                </div>
                <div className="bg-white/10 p-6 rounded-lg">
                  <h3 className="font-semibold text-lg mb-2">OCR Technology</h3>
                  <p className="text-blue-100">Instant prescription scanning and digitization</p>
                </div>
                <div className="bg-white/10 p-6 rounded-lg">
                  <h3 className="font-semibold text-lg mb-2">Smart Reminders</h3>
                  <p className="text-blue-100">Personalized medication scheduling system</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Future Vision */}
        <Card className="border-0 shadow-lg">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl md:text-3xl text-gray-900">The Future of Healthcare</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="max-w-4xl mx-auto text-center">
              <p className="text-gray-600 text-lg leading-relaxed mb-8">
                We're continuously evolving our platform to integrate with wearable devices, 
                partner with healthcare providers, and implement predictive analytics to help 
                prevent health issues before they occur. Our roadmap includes:
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="text-left">
                  <h3 className="font-semibold text-lg text-gray-900 mb-3">Near Term Goals</h3>
                  <ul className="space-y-2 text-gray-600">
                    <li>• Integration with wearable health devices</li>
                    <li>• Advanced OCR with medication interaction warnings</li>
                    <li>• Telemedicine consultation booking</li>
                    <li>• Multi-language support</li>
                  </ul>
                </div>
                
                <div className="text-left">
                  <h3 className="font-semibold text-lg text-gray-900 mb-3">Long Term Vision</h3>
                  <ul className="space-y-2 text-gray-600">
                    <li>• Predictive health analytics</li>
                    <li>• Healthcare provider partnerships</li>
                    <li>• Global health community platform</li>
                    <li>• AI-driven health recommendations</li>
                  </ul>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}