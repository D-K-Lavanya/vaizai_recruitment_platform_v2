import React, { useState } from 'react';
import api from '../api/axios';

export default function BillingManager() {
  const [loading, setLoading] = useState(false);
  const [currentTier, setCurrentTier] = useState('starter');

  React.useEffect(() => {
    const fetchTier = async () => {
      try {
        const { data } = await api.get('/auth/me');
        if (data.company && data.company.tier) {
          setCurrentTier(data.company.tier);
        }
      } catch (err) {
        console.error('Failed to fetch user tier:', err);
      }
    };
    fetchTier();
  }, []);

  const plans = [
    { 
      name: 'Starter', 
      id: 'starter',
      price: '₹199', 
      features: ['10 Active Jobs', 'AI Basic Parsing', 'Standard Support', 'Upgrade Pipeline'], 
      active: currentTier === 'starter',
      buttonText: 'Current Plan' 
    },
    { 
      name: 'Professional', 
      id: 'pro',
      price: '₹299', 
      features: ['50 Active Jobs', 'Neural Ranking Engine', 'Interview Scheduler', 'Priority Support'], 
      active: currentTier === 'pro',
      buttonText: 'Manage Billing' 
    },
    { 
      name: 'Elite', 
      id: 'elite',
      price: '₹599', 
      features: ['100 Active Jobs', 'Full NLP Customization', 'Dedicated Account Manager', '24/7 Priority', 'Upgrade Pipeline'], 
      active: currentTier === 'elite',
      buttonText: 'Upgrade Pipeline' 
    },
  ];

  const loadRazorpay = () => {
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handleUpgrade = async (plan) => {
    if (plan.active) return;
    
    setLoading(true);
    try {
      const res = await loadRazorpay();
      if (!res) {
        alert('Razorpay SDK failed to load. Check your internet connection.');
        return;
      }

      // 1. Create Order on Backend
      const { data } = await api.post('/billing/create-order', {
        targetTier: plan.id
      });

      if (!data.success) throw new Error('Order creation failed');

      // 2. Open Razorpay Checkout
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID, 
        amount: data.amount,
        currency: data.currency,
        name: 'Recruitment Corp',
        description: `${plan.name} Subscription Upgrade`,
        order_id: data.order_id,
        handler: async (response) => {
          try {
            // 3. Verify Payment on Backend
            const verifyRes = await api.post('/billing/verify-subscription', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              selectedPlan: plan.id
            });

            if (verifyRes.data.success) {
              alert(`Upgrade Successful! ${plan.name} features unlocked.`);
              window.location.reload(); // Refresh to reflect tier changes
            }
          } catch (err) {
            console.error('Verification error:', err);
            alert('Payment verification failed.');
          }
        },
        prefill: {
          name: 'Recruiter Admin',
          email: 'admin@recruitment.com',
        },
        theme: {
          color: '#10b981',
        },
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.open();

    } catch (error) {
      console.error('Payment initialization error:', error);
      alert('Could not initiate payment.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-700 text-left">
      <div>
        <h2 className="text-3xl font-black text-brand-text tracking-tight">Subscription <span className="text-brand-primary">Control</span></h2>
        <p className="text-brand-muted font-bold uppercase tracking-widest text-[10px] mt-1">Manage your enterprise license and usage</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {plans.map((plan) => (
          <div key={plan.name} className={`p-10 border-2 rounded-[3rem] relative overflow-hidden transition-all duration-300 ${
            plan.active 
            ? 'bg-brand-primary/5 border-brand-primary shadow-2xl' 
            : 'bg-brand-surface border-brand-border hover:border-brand-primary/30'
          }`}>
            {plan.active && (
              <div className="absolute top-6 right-6 bg-brand-primary text-slate-950 text-[8px] font-black px-3 py-1 rounded-full uppercase tracking-[0.2em]">Current Plan</div>
            )}
            
            <h3 className="text-xl font-black text-white mb-1 uppercase tracking-widest">{plan.name}</h3>
            <div className="flex items-baseline gap-1 mb-8">
               <span className="text-4xl font-black text-white">{plan.price}</span>
               {plan.price !== 'Custom' && <span className="text-xs text-brand-muted font-bold">/month</span>}
            </div>

            <ul className="space-y-4 mb-10">
              {plan.features.map(feature => (
                <li key={feature} className="flex items-center gap-3 text-xs font-bold text-brand-muted group">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-primary" />
                  {feature}
                </li>
              ))}
            </ul>

            <button 
              onClick={() => handleUpgrade(plan)}
              disabled={loading || plan.active}
              className={`w-full py-4 rounded-2xl font-black uppercase tracking-widest text-xs transition-all ${
                plan.active 
                ? 'bg-brand-primary text-slate-950 shadow-lg shadow-brand-primary/20 cursor-default' 
                : 'bg-slate-950 border border-brand-border text-brand-muted hover:text-white hover:border-brand-primary'
              } ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {loading && plan.name === 'Professional' ? 'Processing...' : plan.buttonText}
            </button>
          </div>
        ))}
      </div>

      <div className="p-10 bg-slate-950/50 border border-brand-border border-dashed rounded-[3rem] flex flex-col md:flex-row items-center justify-between gap-8">
         <div className="text-left">
            <h4 className="text-lg font-black text-white mb-2 uppercase tracking-widest">Usage Quota</h4>
            <p className="text-xs text-brand-muted font-bold">You have utilized 4.2GB of 10GB NLP processing storage.</p>
         </div>
         <div className="w-full md:w-64 h-3 bg-slate-900 rounded-full overflow-hidden border border-brand-border">
            <div className="h-full bg-brand-primary w-[42%] rounded-full shadow-[0_0_15px_rgba(16,185,129,0.5)]" />
         </div>
      </div>
    </div>
  );
}
