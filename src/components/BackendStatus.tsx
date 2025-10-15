import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { Database, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

interface BackendStatusProps {
  onSetupDatabase?: () => void;
}

export const BackendStatus: React.FC<BackendStatusProps> = ({ onSetupDatabase }) => {
  const [isConnected, setIsConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [tables, setTables] = useState<string[]>([]);

  useEffect(() => {
    checkConnection();
  }, []);

  const checkConnection = async () => {
    try {
      const { data, error } = await supabase.from('profiles').select('count', { count: 'exact' }).limit(1);
      
      if (!error) {
        setIsConnected(true);
        // Check for profiles table (the only table we have currently)
        setTables(['profiles']);
      }
    } catch (error) {
      setIsConnected(false);
    } finally {
      setLoading(false);
    }
  };

  const requiredTables = [
    'profiles'
  ];

  const allTablesExist = requiredTables.every(table => tables.includes(table));

  if (loading) {
    return (
      <Card className="mb-6">
        <CardContent className="p-6">
          <div className="flex items-center space-x-2">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
            <span className="text-sm">Checking backend connection...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="mb-6 border-l-4 border-l-primary">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Database className="h-5 w-5" />
          <span>Backend Status</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">Supabase Connection</span>
          {isConnected ? (
            <Badge variant="default" className="bg-green-500 hover:bg-green-600">
              <CheckCircle className="h-3 w-3 mr-1" />
              Connected
            </Badge>
          ) : (
            <Badge variant="destructive">
              <XCircle className="h-3 w-3 mr-1" />
              Disconnected
            </Badge>
          )}
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Database Schema</span>
            {allTablesExist ? (
              <Badge variant="default" className="bg-green-500 hover:bg-green-600">
                <CheckCircle className="h-3 w-3 mr-1" />
                Complete
              </Badge>
            ) : (
              <Badge variant="secondary">
                <AlertCircle className="h-3 w-3 mr-1" />
                Setup Required
              </Badge>
            )}
          </div>
          
          <div className="grid grid-cols-2 gap-2 text-xs">
            {requiredTables.map(table => (
              <div key={table} className="flex items-center justify-between p-2 bg-muted rounded">
                <span>{table}</span>
                {tables.includes(table) ? (
                  <CheckCircle className="h-3 w-3 text-green-500" />
                ) : (
                  <XCircle className="h-3 w-3 text-red-500" />
                )}
              </div>
            ))}
          </div>
        </div>

        {!allTablesExist && onSetupDatabase && (
          <Button 
            onClick={onSetupDatabase}
            className="w-full"
            variant="outline"
          >
            Setup Database Schema
          </Button>
        )}

        <div className="text-xs text-muted-foreground">
          {isConnected ? (
            allTablesExist ? 
              'Backend is ready for Blue Carbon MRV operations.' :
              'Database schema needs to be initialized.'
          ) : (
            'Please check your Supabase configuration and ensure the service is running.'
          )}
        </div>
      </CardContent>
    </Card>
  );
};
