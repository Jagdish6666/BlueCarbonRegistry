import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.4";

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const supabase = createClient(supabaseUrl, supabaseServiceKey);

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface PricingRequest {
  credits: number;
  companyData?: {
    industry_type?: string;
    company_size?: string;
    annual_carbon_emissions?: number;
  };
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { credits, companyData }: PricingRequest = await req.json();

    // Get current base pricing
    const { data: pricingData, error: pricingError } = await supabase
      .from('carbon_pricing')
      .select('*')
      .order('effective_from', { ascending: false })
      .limit(1)
      .single();

    if (pricingError) {
      console.error("Error fetching pricing data:", pricingError);
      throw new Error("Failed to fetch current pricing");
    }

    let basePrice = pricingData?.current_price || 50;
    let finalPrice = basePrice;

    // AI-powered dynamic pricing factors
    const currentDate = new Date();
    const currentMonth = currentDate.getMonth();
    
    // Seasonal factor (higher demand during certain months)
    let seasonalFactor = 1.0;
    if (currentMonth >= 9 && currentMonth <= 11) { // Oct-Dec (before climate summits)
      seasonalFactor = 1.15;
    } else if (currentMonth >= 3 && currentMonth <= 5) { // Apr-Jun (Earth Day season)
      seasonalFactor = 1.10;
    }

    // Industry-based pricing
    let industryFactor = 1.0;
    if (companyData?.industry_type) {
      const highEmissionIndustries = ['manufacturing', 'energy', 'transportation', 'construction'];
      const mediumEmissionIndustries = ['technology', 'finance', 'healthcare'];
      
      if (highEmissionIndustries.includes(companyData.industry_type.toLowerCase())) {
        industryFactor = 1.20; // Higher price for high-emission industries
      } else if (mediumEmissionIndustries.includes(companyData.industry_type.toLowerCase())) {
        industryFactor = 1.10;
      } else {
        industryFactor = 0.95; // Discount for low-emission industries
      }
    }

    // Company size factor
    let sizeFactor = 1.0;
    if (companyData?.company_size) {
      switch (companyData.company_size.toLowerCase()) {
        case 'large':
          sizeFactor = 1.15; // Higher price for large companies
          break;
        case 'medium':
          sizeFactor = 1.05;
          break;
        case 'small':
          sizeFactor = 0.90; // Discount for small companies
          break;
        case 'startup':
          sizeFactor = 0.80; // Higher discount for startups
          break;
      }
    }

    // Volume discount
    let volumeFactor = 1.0;
    if (credits >= 1000) {
      volumeFactor = 0.90; // 10% discount for bulk purchases
    } else if (credits >= 500) {
      volumeFactor = 0.95; // 5% discount
    }

    // Emissions-based factor
    let emissionsFactor = 1.0;
    if (companyData?.annual_carbon_emissions) {
      const emissions = companyData.annual_carbon_emissions;
      if (emissions > 10000) {
        emissionsFactor = 1.25; // Higher price for high-emission companies
      } else if (emissions > 5000) {
        emissionsFactor = 1.15;
      } else if (emissions < 1000) {
        emissionsFactor = 0.90; // Discount for low-emission companies
      }
    }

    // Market demand simulation (simulated AI factor)
    const demandFactor = 1.0 + (Math.random() * 0.1 - 0.05); // ±5% random market variation

    // Calculate final price
    finalPrice = basePrice * seasonalFactor * industryFactor * sizeFactor * volumeFactor * emissionsFactor * demandFactor;

    // Round to 2 decimal places
    finalPrice = Math.round(finalPrice * 100) / 100;

    const totalAmount = finalPrice * credits;

    // Update pricing record with new calculation
    const factorsData = {
      seasonal_factor: seasonalFactor,
      industry_factor: industryFactor,
      size_factor: sizeFactor,
      volume_factor: volumeFactor,
      emissions_factor: emissionsFactor,
      demand_factor: demandFactor,
      base_price: basePrice,
      final_price: finalPrice,
      calculated_for_credits: credits,
      calculation_timestamp: new Date().toISOString()
    };

    const { error: updateError } = await supabase
      .from('carbon_pricing')
      .insert({
        base_price: basePrice,
        current_price: finalPrice,
        seasonal_factor: seasonalFactor,
        demand_factor: demandFactor,
        supply_factor: 1.0,
        market_multiplier: industryFactor * sizeFactor * volumeFactor * emissionsFactor,
        factors_data: factorsData,
        calculated_by: 'ai_system',
        effective_from: new Date().toISOString()
      });

    if (updateError) {
      console.error("Error updating pricing:", updateError);
    }

    const response = {
      success: true,
      pricing: {
        base_price: basePrice,
        final_price: finalPrice,
        total_amount: totalAmount,
        credits: credits,
        factors: {
          seasonal: seasonalFactor,
          industry: industryFactor,
          company_size: sizeFactor,
          volume_discount: volumeFactor,
          emissions_based: emissionsFactor,
          market_demand: demandFactor
        },
        breakdown: {
          seasonal_adjustment: ((seasonalFactor - 1) * 100).toFixed(1) + '%',
          industry_adjustment: ((industryFactor - 1) * 100).toFixed(1) + '%',
          size_adjustment: ((sizeFactor - 1) * 100).toFixed(1) + '%',
          volume_discount: ((1 - volumeFactor) * 100).toFixed(1) + '%',
          emissions_adjustment: ((emissionsFactor - 1) * 100).toFixed(1) + '%'
        }
      }
    };

    return new Response(JSON.stringify(response), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders,
      },
    });
  } catch (error: any) {
    console.error("Error in calculate-carbon-pricing function:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);
