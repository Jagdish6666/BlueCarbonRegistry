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

interface BlockchainRegistryRequest {
  action: 'register_project' | 'issue_credits' | 'transfer_credits' | 'verify_data';
  data: any;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { action, data }: BlockchainRegistryRequest = await req.json();
    console.log(`Processing blockchain action: ${action}`, data);

    switch (action) {
      case 'register_project':
        return await registerProject(data);
      case 'issue_credits':
        return await issueCredits(data);
      case 'transfer_credits':
        return await transferCredits(data);
      case 'verify_data':
        return await verifyData(data);
      default:
        throw new Error(`Invalid action: ${action}`);
    }
  } catch (error) {
    console.error('Error in blockchain-registry function:', error);
    return new Response(
      JSON.stringify({ error: error.message }), 
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});

async function registerProject(data: any) {
  const { submissionId, projectData } = data;
  
  // Simulate blockchain interaction - generate transaction hash
  const transactionHash = `0x${Math.random().toString(16).substr(2, 64)}`;
  const blockNumber = Math.floor(Math.random() * 1000000) + 15000000;
  
  console.log(`Registering project ${submissionId} on blockchain`);
  
  // Store blockchain transaction record
  const { error: txError } = await supabase
    .from('blockchain_transactions')
    .insert({
      transaction_hash: transactionHash,
      block_number: blockNumber,
      transaction_type: 'project_registration',
      submission_id: submissionId,
      from_address: '0x742d35cc69ba352fccb14adedcd79e9c44e98765',
      to_address: '0x8ba1f109551bd432803012645hac136c1gad80c9',
      gas_used: 21000,
      gas_price: 20000000000,
      transaction_fee: 0.00042,
      status: 'confirmed',
      block_timestamp: new Date().toISOString()
    });

  if (txError) {
    console.error('Error storing blockchain transaction:', txError);
    throw new Error('Failed to store blockchain transaction');
  }

  // Update submission with blockchain hash
  const { error: updateError } = await supabase
    .from('submissions')
    .update({ blockchain_tx_hash: transactionHash })
    .eq('id', submissionId);

  if (updateError) {
    console.error('Error updating submission with blockchain hash:', updateError);
    throw new Error('Failed to update submission');
  }

  return new Response(
    JSON.stringify({ 
      success: true, 
      transactionHash,
      blockNumber,
      message: 'Project successfully registered on blockchain'
    }),
    { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  );
}

async function issueCredits(data: any) {
  const { submissionId, creditAmount, recipientId } = data;
  
  // Simulate blockchain credit issuance
  const transactionHash = `0x${Math.random().toString(16).substr(2, 64)}`;
  const tokenId = `CC${Date.now()}${Math.floor(Math.random() * 1000)}`;
  const blockNumber = Math.floor(Math.random() * 1000000) + 15000000;
  
  console.log(`Issuing ${creditAmount} carbon credits for submission ${submissionId}`);
  
  // Create carbon credit record
  const { error: creditError } = await supabase
    .from('carbon_credits')
    .insert({
      submission_id: submissionId,
      credits_issued: creditAmount,
      recipient_id: recipientId,
      issued_by: recipientId, // Assuming admin is issuing
      blockchain_tx_hash: transactionHash,
      token_id: tokenId,
      token_contract_address: '0x1234567890abcdef1234567890abcdef12345678'
    });

  if (creditError) {
    console.error('Error creating carbon credit:', creditError);
    throw new Error('Failed to create carbon credit');
  }

  // Store blockchain transaction
  const { error: txError } = await supabase
    .from('blockchain_transactions')
    .insert({
      transaction_hash: transactionHash,
      block_number: blockNumber,
      transaction_type: 'credit_issuance',
      submission_id: submissionId,
      from_address: '0x742d35cc69ba352fccb14adedcd79e9c44e98765',
      to_address: '0x8ba1f109551bd432803012645hac136c1gad80c9',
      gas_used: 45000,
      gas_price: 20000000000,
      transaction_fee: 0.0009,
      status: 'confirmed',
      block_timestamp: new Date().toISOString()
    });

  if (txError) {
    console.error('Error storing blockchain transaction:', txError);
  }

  return new Response(
    JSON.stringify({ 
      success: true, 
      transactionHash,
      tokenId,
      creditAmount,
      message: 'Carbon credits successfully issued on blockchain'
    }),
    { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  );
}

async function transferCredits(data: any) {
  const { creditId, fromAddress, toAddress, amount } = data;
  
  // Simulate blockchain transfer
  const transactionHash = `0x${Math.random().toString(16).substr(2, 64)}`;
  const blockNumber = Math.floor(Math.random() * 1000000) + 15000000;
  
  console.log(`Transferring ${amount} credits from ${fromAddress} to ${toAddress}`);
  
  // Store blockchain transaction
  const { error: txError } = await supabase
    .from('blockchain_transactions')
    .insert({
      transaction_hash: transactionHash,
      block_number: blockNumber,
      transaction_type: 'credit_transfer',
      carbon_credit_id: creditId,
      from_address: fromAddress,
      to_address: toAddress,
      gas_used: 35000,
      gas_price: 20000000000,
      transaction_fee: 0.0007,
      status: 'confirmed',
      block_timestamp: new Date().toISOString()
    });

  if (txError) {
    console.error('Error storing transfer transaction:', txError);
    throw new Error('Failed to store transfer transaction');
  }

  return new Response(
    JSON.stringify({ 
      success: true, 
      transactionHash,
      message: 'Credit transfer completed on blockchain'
    }),
    { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  );
}

async function verifyData(data: any) {
  const { submissionId, verificationData } = data;
  
  // Simulate blockchain verification update
  const transactionHash = `0x${Math.random().toString(16).substr(2, 64)}`;
  const blockNumber = Math.floor(Math.random() * 1000000) + 15000000;
  
  console.log(`Updating verification data for submission ${submissionId}`);
  
  // Store blockchain transaction
  const { error: txError } = await supabase
    .from('blockchain_transactions')
    .insert({
      transaction_hash: transactionHash,
      block_number: blockNumber,
      transaction_type: 'verification_update',
      submission_id: submissionId,
      from_address: '0x742d35cc69ba352fccb14adedcd79e9c44e98765',
      to_address: '0x8ba1f109551bd432803012645hac136c1gad80c9',
      gas_used: 28000,
      gas_price: 20000000000,
      transaction_fee: 0.00056,
      status: 'confirmed',
      block_timestamp: new Date().toISOString()
    });

  if (txError) {
    console.error('Error storing verification transaction:', txError);
    throw new Error('Failed to store verification transaction');
  }

  return new Response(
    JSON.stringify({ 
      success: true, 
      transactionHash,
      message: 'Verification data updated on blockchain'
    }),
    { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  );
}
