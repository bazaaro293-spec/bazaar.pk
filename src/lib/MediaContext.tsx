import { createContext, useContext } from 'react';
import { resolveMediaUrl, type SiteMediaMap } from './mediaCache';

interface MediaContextValue {
  mediaMap: SiteMediaMap;
  registerMedia: (id: string, dataUrl: string) => void;
  resolve: (url: string | undefined, fallback?: string) => string;
}

const DEFAULT_VALUE: MediaContextValue = {
  mediaMap: {},
  registerMedia: () => {},
  resolve: (url, fallback = '') => resolveMediaUrl(url, {}, fallback),
};

export const MediaContext = createContext<MediaContextValue>(DEFAULT_VALUE);

export function useMedia(): MediaContextValue {
  return useContext(MediaContext);
}
