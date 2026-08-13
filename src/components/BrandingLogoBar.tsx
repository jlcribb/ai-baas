import React from 'react';
import { ResolvedBotBranding, ResolvedLogo, BotLogoSource } from '../types';
import { Building2, Layers, Bot as BotIcon, Image as ImageIcon } from 'lucide-react';

interface BrandingLogoBarProps {
  resolved: ResolvedBotBranding;
  showLabels?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sourceIcons: Record<BotLogoSource, React.ElementType> = {
  ORGANIZATION: Building2,
  PROJECT: Layers,
  BOT: BotIcon,
};

const sourceNames: Record<BotLogoSource, string> = {
  ORGANIZATION: 'Cliente / Org',
  PROJECT: 'Proyecto',
  BOT: 'Bot',
};

export const BrandingLogoBar: React.FC<BrandingLogoBarProps> = ({
  resolved,
  showLabels = true,
  size = 'md',
  className = '',
}) => {
  const sizeClasses = {
    sm: 'w-6 h-6 text-xs',
    md: 'w-8 h-8 text-sm',
    lg: 'w-10 h-10 text-base',
  };

  const imgSize = {
    sm: 'w-6 h-6',
    md: 'w-8 h-8',
    lg: 'w-10 h-10',
  };

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <div className="flex items-center gap-2 flex-wrap">
        {resolved.logos.map((logo, index) => {
          const IconComp = sourceIcons[logo.source] || ImageIcon;

          return (
            <div
              key={`${logo.source}_${index}`}
              className="flex items-center gap-1.5 bg-slate-800/80 border border-slate-700/60 rounded-lg px-2.5 py-1.5 text-slate-200"
              title={`${logo.label} (${logo.mode === 'CUSTOM' ? 'Logo Personalizado' : 'Logo Genérico'})`}
            >
              <div className={`relative flex items-center justify-center rounded bg-slate-900 border border-slate-700/80 overflow-hidden ${imgSize[size]}`}>
                <img
                  src={logo.url}
                  alt={logo.altText}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    // Fallback icon on error
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
              </div>

              {showLabels && (
                <div className="flex flex-col">
                  <div className="flex items-center gap-1">
                    <IconComp className="w-3 h-3 text-indigo-400" />
                    <span className="text-xs font-semibold text-slate-200">
                      {sourceNames[logo.source]}
                    </span>
                    <span
                      className={`text-[10px] px-1 py-0.2 rounded font-mono uppercase font-bold ${
                        logo.mode === 'CUSTOM'
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                          : 'bg-slate-700 text-slate-400 border border-slate-600'
                      }`}
                    >
                      {logo.mode}
                    </span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {resolved.displayMode === 'SINGLE' && showLabels && (
        <span className="text-[11px] font-medium text-slate-400 bg-slate-800/60 border border-slate-700 px-2 py-0.5 rounded">
          Modo Unificado ({sourceNames[resolved.singleLogoSource || 'BOT']})
        </span>
      )}
    </div>
  );
};
