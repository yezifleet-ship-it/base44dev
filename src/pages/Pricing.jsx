
import React, { useState, useEffect } from "react";
import { User } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Check, Star, Zap, Building, CreditCard, Smartphone } from "lucide-react"; // Added CreditCard, Smartphone
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

const plans = {
  monthly: [
    {
      name: "Free",
      price: "$0",
      quota: "5 GB",
      icon: Star,
      features: ["Up to 5 GB storage", "Basic file sharing", "Standard support"],
      isCurrent: (user) => user?.subscription_plan === 'free',
      action: "Current Plan",
      planId: 'free',
      bytes: 5 * 1024 * 1024 * 1024,
    },
    {
      name: "Pro",
      price: "$10",
      quota: "100 GB",
      icon: Zap,
      features: ["100 GB storage", "Advanced sharing", "Version history", "Priority support"],
      isCurrent: (user) => user?.subscription_plan === 'pro',
      action: "Upgrade to Pro",
      planId: 'pro',
      bytes: 100 * 1024 * 1024 * 1024,
    },
    {
      name: "Business",
      price: "$25",
      quota: "1 TB",
      icon: Building,
      features: ["1 TB storage per user", "Team collaboration", "Admin console", "24/7 dedicated support"],
      isCurrent: (user) => user?.subscription_plan === 'business',
      action: "Upgrade to Business",
      planId: 'business',
      bytes: 1024 * 1024 * 1024 * 1024,
    }
  ]
};

export default function PricingPage() {
  const [user, setUser] = useState(null);
  const [isYearly, setIsYearly] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showPaymentSimulation, setShowPaymentSimulation] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const currentUser = await User.me();
        setUser(currentUser);
      } catch (error) {
        console.error("Not logged in");
      }
    };
    fetchUser();
  }, []);

  const handleSelectPlan = (plan) => {
    if (plan.isCurrent(user)) return;
    setSelectedPlan(plan);
    setShowPaymentSimulation(true);
  };

  const simulatePayment = async () => {
    if (!selectedPlan || !user) return;
    
    setIsLoading(true);
    
    // Simulate payment processing delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    try {
      await User.updateMyUserData({
        subscription_plan: selectedPlan.planId,
        storage_quota: selectedPlan.bytes
      });
      const updatedUser = await User.me();
      setUser(updatedUser);
      setShowPaymentSimulation(false);
      setSelectedPlan(null);
    } catch (error) {
      console.error("Upgrade failed:", error);
    }
    setIsLoading(false);
  };

  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-slate-900 mb-4">Choose Your Plan</h1>
        <p className="text-lg text-slate-600 max-w-2xl mx-auto">
          Upgrade to unlock more storage and powerful features for your cloud storage needs.
        </p>
      </div>

      {/* Payment Method Simulation */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl p-6 mb-10 text-center">
        <h3 className="text-lg font-semibold text-slate-900 mb-2">Multiple Payment Options</h3>
        <div className="flex flex-wrap justify-center gap-4 text-sm text-slate-600">
          <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg">
            <CreditCard className="w-4 h-4" />
            Web: Stripe/PayPal
          </div>
          <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg">
            <Smartphone className="w-4 h-4" />
            iOS: Apple Pay
          </div>
          <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg">
            <Smartphone className="w-4 h-4" />
            Android: Google Pay
          </div>
        </div>
        <p className="text-xs text-slate-500 mt-2">* This is a demonstration - no actual payment will be processed</p>
      </div>

      <div className="flex items-center justify-center gap-4 mb-10">
        <Label htmlFor="billing-cycle">Monthly</Label>
        <Switch
          id="billing-cycle"
          checked={isYearly}
          onCheckedChange={setIsYearly}
        />
        <Label htmlFor="billing-cycle">Yearly</Label>
        <div className="bg-emerald-100 text-emerald-800 text-xs font-bold px-2 py-1 rounded-full">Save 20%</div>
      </div>
      
      <div className="grid md:grid-cols-3 gap-8">
        {plans.monthly.map((plan) => {
          const Icon = plan.icon;
          const isCurrent = plan.isCurrent(user);
          const price = isYearly ? `$${Math.round(parseInt(plan.price.substring(1)) * 12 * 0.8)}` : plan.price;
          const period = isYearly ? '/year' : '/month';

          return (
            <Card
              key={plan.name}
              className={`border-2 transition-all duration-300 ${
                isCurrent 
                  ? 'border-blue-500 shadow-2xl scale-105' 
                  : 'border-slate-200 shadow-sm hover:shadow-xl hover:border-blue-300'
              }`}
            >
              <CardHeader className="text-center p-8">
                <Icon className="w-10 h-10 mx-auto mb-4 text-blue-600" />
                <CardTitle className="text-2xl font-bold">{plan.name}</CardTitle>
                <p className="text-4xl font-extrabold text-slate-900 mt-4">
                  {price}
                  {plan.name !== 'Free' && <span className="text-base font-normal text-slate-500">{period}</span>}
                </p>
                <p className="text-slate-600 mt-2">{plan.quota} Storage</p>
              </CardHeader>
              <CardContent className="px-8">
                <ul className="space-y-3">
                  {plan.features.map(feature => (
                    <li key={feature} className="flex items-center gap-3">
                      <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                      <span className="text-slate-700">{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
              <CardFooter className="p-8">
                <Button
                  className={`w-full text-lg py-6 transition-all duration-300 ${
                    isCurrent 
                      ? 'bg-green-100 text-green-800 border-green-200' 
                      : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg hover:shadow-xl'
                  }`}
                  onClick={() => handleSelectPlan(plan)}
                  disabled={isCurrent || isLoading}
                >
                  {isCurrent ? '✓ Current Plan' : `Choose ${plan.name}`}
                </Button>
              </CardFooter>
            </Card>
          );
        })}
      </div>

      {/* Payment Simulation Modal */}
      {showPaymentSimulation && selectedPlan && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>Complete Your Upgrade</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-slate-50 rounded-lg p-4">
                <h3 className="font-semibold">{selectedPlan.name}</h3>
                <p className="text-slate-600">{selectedPlan.quota} Storage</p>
                <p className="text-2xl font-bold text-blue-600 mt-2">
                  {isYearly ? `$${Math.round(parseInt(selectedPlan.price.substring(1)) * 12 * 0.8)}` : selectedPlan.price}
                  <span className="text-sm font-normal text-slate-500">
                    {isYearly ? '/year' : '/month'}
                  </span>
                </p>
              </div>

              <div className="space-y-3">
                <h4 className="font-medium">Payment Method</h4>
                <div className="grid gap-2">
                  <div className="flex items-center gap-3 p-3 border border-blue-200 bg-blue-50 rounded-lg">
                    <div className="w-4 h-4 bg-blue-600 rounded-full"></div>
                    <span className="flex-1">Stripe Payment (Demo)</span>
                    <CreditCard className="w-4 h-4 text-blue-600" />
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowPaymentSimulation(false);
                    setSelectedPlan(null);
                  }}
                  disabled={isLoading}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  onClick={simulatePayment}
                  disabled={isLoading}
                  className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600"
                >
                  {isLoading ? 'Processing...' : 'Confirm Upgrade'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="text-center mt-8">
        <p className="text-slate-500 mb-4">Secure payments powered by industry-leading providers</p>
        <p className="text-sm text-slate-400">
          * This is a demonstration environment. No real payments will be processed.
        </p>
      </div>
    </div>
  );
}
