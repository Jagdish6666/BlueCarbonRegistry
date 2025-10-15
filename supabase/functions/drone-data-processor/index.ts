import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.38.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Initialize Supabase client
const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const supabase = createClient(supabaseUrl, supabaseKey);

interface DroneDataRequest {
  submissionId: string;
  surveyDate: string;
  pilotName: string;
  flightData: {
    duration: number;
    areaCovered: number;
    altitude: number;
    weatherConditions: string;
    gpsCoordinates: Array<{lat: number, lng: number}>;
  };
  measurements: {
    vegetationCoverage: number;
    speciesIdentified: string[];
    soilPH: number[];
    waterQuality: any;
    biomassEstimate: any;
    carbonStockEstimate: number;
  };
  images: string[];
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const droneData: DroneDataRequest = await req.json();
    console.log('Processing drone survey data for submission:', droneData.submissionId);

    // Process and validate drone data
    const processedData = await processDroneData(droneData);
    
    // Store in drone_survey_data table
    const { data: surveyRecord, error: insertError } = await supabase
      .from('drone_survey_data')
      .insert({
        submission_id: droneData.submissionId,
        survey_date: droneData.surveyDate,
        pilot_name: droneData.pilotName,
        flight_duration_minutes: droneData.flightData.duration,
        area_covered_hectares: droneData.flightData.areaCovered,
        altitude_meters: droneData.flightData.altitude,
        weather_conditions: droneData.flightData.weatherConditions,
        vegetation_coverage_percentage: droneData.measurements.vegetationCoverage,
        species_identified: droneData.measurements.speciesIdentified,
        image_urls: droneData.images,
        gps_coordinates: droneData.flightData.gpsCoordinates,
        soil_ph_levels: droneData.measurements.soilPH,
        water_quality_data: droneData.measurements.waterQuality,
        biomass_estimates: droneData.measurements.biomassEstimate,
        carbon_stock_estimate: droneData.measurements.carbonStockEstimate,
        verification_status: 'pending'
      })
      .select()
      .single();

    if (insertError) {
      console.error('Error storing drone survey data:', insertError);
      throw new Error('Failed to store drone survey data');
    }

    // Register this drone survey on blockchain for immutable record
    const blockchainResult = await registerDroneDataOnBlockchain(surveyRecord.id, droneData);
    
    // Update with blockchain hash
    if (blockchainResult.success) {
      await supabase
        .from('drone_survey_data')
        .update({ blockchain_tx_hash: blockchainResult.transactionHash })
        .eq('id', surveyRecord.id);
    }

    // Analyze data for anomalies and generate insights
    const analysis = await analyzeDroneData(droneData);

    return new Response(
      JSON.stringify({ 
        success: true,
        surveyId: surveyRecord.id,
        blockchainHash: blockchainResult.transactionHash,
        analysis,
        message: 'Drone survey data processed and registered on blockchain'
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in drone-data-processor function:', error);
    return new Response(
      JSON.stringify({ error: error.message }), 
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});

async function processDroneData(droneData: DroneDataRequest) {
  // Validate GPS coordinates
  if (!droneData.flightData.gpsCoordinates || droneData.flightData.gpsCoordinates.length === 0) {
    throw new Error('GPS coordinates are required for drone survey data');
  }

  // Validate vegetation coverage percentage
  if (droneData.measurements.vegetationCoverage < 0 || droneData.measurements.vegetationCoverage > 100) {
    throw new Error('Vegetation coverage must be between 0 and 100 percent');
  }

  // Validate carbon stock estimate
  if (droneData.measurements.carbonStockEstimate < 0) {
    throw new Error('Carbon stock estimate cannot be negative');
  }

  return {
    validated: true,
    processedAt: new Date().toISOString(),
    dataQuality: calculateDataQuality(droneData)
  };
}

function calculateDataQuality(droneData: DroneDataRequest): number {
  let qualityScore = 100;
  
  // Reduce score for missing data
  if (!droneData.pilotName) qualityScore -= 10;
  if (!droneData.measurements.speciesIdentified || droneData.measurements.speciesIdentified.length === 0) qualityScore -= 15;
  if (!droneData.measurements.soilPH || droneData.measurements.soilPH.length === 0) qualityScore -= 10;
  if (!droneData.images || droneData.images.length === 0) qualityScore -= 20;
  if (droneData.flightData.gpsCoordinates.length < 10) qualityScore -= 15;
  
  // Ensure minimum quality score
  return Math.max(qualityScore, 0);
}

async function registerDroneDataOnBlockchain(surveyId: string, droneData: DroneDataRequest) {
  try {
    // Simulate blockchain registration of drone survey data
    const transactionHash = `0x${Math.random().toString(16).substr(2, 64)}`;
    const blockNumber = Math.floor(Math.random() * 1000000) + 15000000;
    
    console.log(`Registering drone survey ${surveyId} on blockchain`);
    
    // Store blockchain transaction record
    const { error } = await supabase
      .from('blockchain_transactions')
      .insert({
        transaction_hash: transactionHash,
        block_number: blockNumber,
        transaction_type: 'verification_update',
        submission_id: droneData.submissionId,
        from_address: '0x742d35cc69ba352fccb14adedcd79e9c44e98765',
        to_address: '0x8ba1f109551bd432803012645hac136c1gad80c9',
        gas_used: 42000,
        gas_price: 20000000000,
        transaction_fee: 0.00084,
        status: 'confirmed',
        block_timestamp: new Date().toISOString()
      });

    if (error) {
      console.error('Error storing drone survey blockchain transaction:', error);
      return { success: false, error: error.message };
    }

    return { 
      success: true, 
      transactionHash,
      blockNumber 
    };
    
  } catch (error) {
    console.error('Error registering drone data on blockchain:', error);
    return { success: false, error: error.message };
  }
}

async function analyzeDroneData(droneData: DroneDataRequest) {
  const analysis = {
    dataQuality: calculateDataQuality(droneData),
    insights: [],
    recommendations: [],
    alerts: []
  };

  // Analyze vegetation coverage
  if (droneData.measurements.vegetationCoverage < 30) {
    analysis.alerts.push({
      type: 'warning',
      message: 'Low vegetation coverage detected',
      severity: 'medium'
    });
    analysis.recommendations.push('Consider additional planting in areas with low vegetation coverage');
  } else if (droneData.measurements.vegetationCoverage > 80) {
    analysis.insights.push('Excellent vegetation recovery observed');
  }

  // Analyze species diversity
  const speciesCount = droneData.measurements.speciesIdentified?.length || 0;
  if (speciesCount < 3) {
    analysis.recommendations.push('Increase species diversity to improve ecosystem resilience');
  } else if (speciesCount > 8) {
    analysis.insights.push('High species diversity indicates healthy ecosystem development');
  }

  // Analyze carbon stock potential
  if (droneData.measurements.carbonStockEstimate > 50) {
    analysis.insights.push('High carbon sequestration potential identified');
  }

  return analysis;
}
