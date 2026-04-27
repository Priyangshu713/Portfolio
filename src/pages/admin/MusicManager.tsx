import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { Music, Upload, Trash2, CheckCircle, RefreshCcw, Loader2 } from 'lucide-react';

interface MusicTrack {
  name: string;
  url: string;
  created_at: string;
}

interface ActiveMusicConfig {
  url: string;
  name: string;
}

const MusicManager: React.FC = () => {
  const [tracks, setTracks] = useState<MusicTrack[]>([]);
  const [activeConfig, setActiveConfig] = useState<ActiveMusicConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [notification, setNotification] = useState<{message: string, type: 'success' | 'error'} | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const showNotification = (message: string, type: 'success' | 'error') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3500);
  };

  useEffect(() => {
    fetchMusicData();
  }, []);

  const fetchMusicData = async () => {
    try {
      setLoading(true);
      // Fetch Active Music Config
      const { data: configData, error: configError } = await supabase
        .from('portfolio_settings')
        .select('value')
        .eq('key', 'music_config')
        .single();
      
      if (!configError && configData?.value) {
        setActiveConfig(JSON.parse(configData.value) as ActiveMusicConfig);
      }

      // Fetch uploaded files from bucket
      const { data: files, error: filesError } = await supabase
        .storage
        .from('background_music')
        .list();

      if (filesError) throw filesError;

      // Filter out strange empty files and map to structured objects
      const validTracks = (files || [])
        .filter(f => f.name !== '.emptyFolderPlaceholder')
        .map(f => {
          // Construct direct CDN URL bypassing the local proxy (avoids localhost poisoning in DB)
          const supabaseBase = import.meta.env.VITE_SUPABASE_URL;
          const publicUrl = `${supabaseBase}/storage/v1/object/public/background_music/${f.name}`;
          
          return {
            name: f.name,
            url: publicUrl,
            created_at: f.created_at || new Date().toISOString()
          };
        })
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

      setTracks(validTracks);
    } catch (err: any) {
      console.error('Error fetching music data:', err);
      showNotification('Failed to load music files. Ensure bucket exists.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate type
    if (!file.type.startsWith('audio/')) {
      showNotification('Please upload a valid audio file (.mp3, .wav, etc)', 'error');
      return;
    }

    try {
      setUploading(true);
      
      const fileName = `${Date.now()}_${file.name.replace(/\s+/g, '_')}`;
      
      const { error: uploadError } = await supabase.storage
        .from('background_music')
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: false
        });

      if (uploadError) throw uploadError;

      showNotification('Music uploaded successfully!', 'success');
      fetchMusicData();
      
    } catch (error: any) {
      console.error('Upload Error:', error);
      showNotification(error.message || 'Failed to upload music', 'error');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const setAsActive = async (track: MusicTrack) => {
    try {
      const newConfig: ActiveMusicConfig = {
        name: track.name,
        url: track.url
      };

      const { error } = await supabase
        .from('portfolio_settings')
        .upsert({ 
          key: 'music_config', 
          value: JSON.stringify(newConfig) 
        });

      if (error) throw error;

      setActiveConfig(newConfig);
      showNotification(`Active music set to: ${track.name.replace(/^\d+_/, '')}`, 'success');
    } catch (err: any) {
      console.error('Save active config error:', err);
      showNotification('Failed to save active setting', 'error');
    }
  };

  const deleteTrack = async (track: MusicTrack) => {
    if (!window.confirm(`Are you sure you want to delete ${track.name.replace(/^\d+_/, '')}?`)) return;

    try {
      const { error } = await supabase.storage
        .from('background_music')
        .remove([track.name]);

      if (error) throw error;
      
      showNotification('Track deleted', 'success');
      
      // If deleted track was active, clear the active track
      if (activeConfig?.name === track.name) {
        await supabase.from('portfolio_settings').delete().eq('key', 'music_config');
        setActiveConfig(null);
      }

      fetchMusicData();
    } catch (err: any) {
      console.error('Delete error', err);
      showNotification('Failed to delete track', 'error');
    }
  };

  return (
    <div className="space-y-8 animate-fade-in relative">
      {notification && (
        <div className={`fixed top-6 right-6 z-[100] px-6 py-3 rounded-xl shadow-xl border font-medium ${
          notification.type === 'success' 
            ? 'bg-green-50 border-green-200 text-green-800' 
            : 'bg-red-50 border-red-200 text-red-800'
        }`}>
          {notification.message}
        </div>
      )}
      
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 flex items-center gap-2">
            <Music className="text-primary-500" />
            Background Music
          </h1>
          <p className="text-gray-500 mt-1">
            Upload MP3/WAV files to Supabase, and set one as the live site background music in one click.
          </p>
        </div>
        
        <div className="flex gap-3 w-full md:w-auto">
          <button
            onClick={fetchMusicData}
            title="Refresh List"
            className="p-3 text-gray-600 bg-gray-50 hover:bg-gray-100 rounded-xl transition-all"
          >
            <RefreshCcw size={20} className={loading && !uploading ? "animate-spin" : ""} />
          </button>
          
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            accept="audio/*" 
            className="hidden" 
          />
          <button
            onClick={handleUploadClick}
            disabled={uploading}
            className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3 bg-gray-900 text-white rounded-xl hover:bg-gray-800 transition-all font-medium disabled:opacity-70"
          >
            {uploading ? (
              <><Loader2 size={18} className="animate-spin" /> Uploading...</>
            ) : (
              <><Upload size={18} /> Upload New Track</>
            )}
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center">
          <h2 className="text-lg font-semibold text-gray-900">Music Library</h2>
          <span className="text-sm font-medium bg-primary-50 text-primary-600 py-1 px-3 rounded-full">
            {tracks.length} Track{tracks.length !== 1 ? 's' : ''}
          </span>
        </div>

        {loading && !uploading ? (
          <div className="p-12 text-center text-gray-500 flex flex-col items-center">
            <Loader2 size={32} className="animate-spin text-primary-500 mb-4" />
            <p>Loading your music library from Supabase...</p>
          </div>
        ) : tracks.length === 0 ? (
          <div className="p-16 text-center flex flex-col items-center justify-center">
            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-4">
              <Music size={32} className="text-gray-300" />
            </div>
            <h3 className="text-xl font-medium text-gray-900 mb-2">No music tracks yet</h3>
            <p className="text-gray-500 max-w-sm mb-6">
              Upload an audio file to start managing your site's background music.
            </p>
            <button
              onClick={handleUploadClick}
              className="px-6 py-2.5 bg-primary-50 text-primary-600 rounded-xl hover:bg-primary-100 transition-colors font-medium border border-primary-200"
            >
              Upload First Track
            </button>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {tracks.map((track) => {
              const isActive = activeConfig?.name === track.name;
              
              return (
                <div 
                  key={track.name} 
                  className={`p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition-colors ${
                    isActive ? 'bg-primary-50/50' : 'hover:bg-gray-50/50'
                  }`}
                >
                  <div className="flex items-center gap-4 flex-1 overflow-hidden">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${
                      isActive ? 'bg-primary-100 text-primary-600' : 'bg-gray-100 text-gray-500'
                    }`}>
                      <Music size={20} className={isActive ? 'animate-pulse' : ''} />
                    </div>
                    <div className="min-w-0 flex-1 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pr-0 sm:pr-8">
                      <div>
                        <h3 className="font-semibold text-gray-900 truncate" title={track.name}>
                          {track.name.replace(/^\d+_/, '')}
                        </h3>
                        <p className="text-sm text-gray-500 truncate">{new Date(track.created_at).toLocaleDateString()}</p>
                      </div>
                      
                      {/* Native Audio Preview */}
                      <audio 
                        controls 
                        src={track.url} 
                        preload="none" 
                        controlsList="nodownload noplaybackrate"
                        className="h-8 w-full sm:max-w-[200px] shrink-0 outline-none grayscale invert-[0.1] contrast-[0.9] origin-left rounded-md" 
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-3 w-full md:w-auto pl-16 md:pl-0">
                    {isActive ? (
                      <span className="flex-1 md:flex-none flex items-center justify-center gap-1.5 px-4 py-2 bg-white border-2 border-primary-500 text-primary-600 text-sm font-semibold rounded-lg shadow-sm">
                        <CheckCircle size={16} /> Active Track
                      </span>
                    ) : (
                      <button
                        onClick={() => setAsActive(track)}
                        className="flex-1 md:flex-none px-4 py-2 bg-white border border-gray-200 text-gray-700 text-sm font-medium rounded-lg hover:border-primary-300 hover:text-primary-600 transition-all shadow-sm flex justify-center"
                      >
                        Set Active
                      </button>
                    )}
                    
                    <button
                      onClick={() => deleteTrack(track)}
                      className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-100"
                      title="Delete Track"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default MusicManager;
