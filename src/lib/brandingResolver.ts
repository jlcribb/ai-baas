import {
  BrandingConfig,
  BotLogoDisplayMode,
  BotLogoSource,
  BotBrandingPolicy,
  MediaAsset,
  ResolvedLogo,
  ResolvedBotBranding,
  Organization,
  AutomationProject,
  Bot,
} from '../types';

// Distinct Generic SVG Logos for platform entity types
export const GENERIC_ORGANIZATION_LOGO =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="%236366f1" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4"/><path d="M10 10h4"/><path d="M10 14h4"/><path d="M10 18h4"/></svg>';

export const GENERIC_PROJECT_LOGO =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="%23a855f7" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>';

export const GENERIC_BOT_LOGO =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="%2310b981" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/></svg>';

/**
 * Resolves an individual entity's logo (Organization, Project, or Bot)
 * respecting tenant asset isolation.
 */
export function resolveEntityLogo(
  source: BotLogoSource,
  branding?: BrandingConfig,
  entityName?: string,
  mediaAssets: MediaAsset[] = [],
  organizationId?: string
): ResolvedLogo {
  const nameLabel = entityName || source;
  const isCustom = branding?.logoMode === 'CUSTOM' && Boolean(branding.logoAssetRef);

  if (isCustom && branding?.logoAssetRef) {
    const assetRef = branding.logoAssetRef;

    // Check if asset reference matches a registered MediaAsset
    const foundAsset = mediaAssets.find((a) => a.id === assetRef);

    if (foundAsset) {
      // Validate Multi-Tenant Asset Isolation
      if (organizationId && foundAsset.organizationId !== organizationId) {
        console.warn(
          `[SECURITY ALERT] Cross-tenant asset violation attempt! Asset ${foundAsset.id} (Org ${foundAsset.organizationId}) used for Org ${organizationId}. Fallback to generic logo.`
        );
        return getGenericLogo(source, nameLabel);
      }
      return {
        source,
        mode: 'CUSTOM',
        url: foundAsset.storageRef,
        label: `Logo particular de ${nameLabel}`,
        altText: `Logo de ${nameLabel}`,
      };
    }

    // Direct URL or predefined reference
    return {
      source,
      mode: 'CUSTOM',
      url: assetRef,
      label: `Logo particular de ${nameLabel}`,
      altText: `Logo de ${nameLabel}`,
    };
  }

  return getGenericLogo(source, nameLabel);
}

function getGenericLogo(source: BotLogoSource, nameLabel: string): ResolvedLogo {
  switch (source) {
    case 'ORGANIZATION':
      return {
        source: 'ORGANIZATION',
        mode: 'GENERIC',
        url: GENERIC_ORGANIZATION_LOGO,
        label: `Logo genérico de organización: ${nameLabel}`,
        altText: `Logo genérico de ${nameLabel}`,
      };
    case 'PROJECT':
      return {
        source: 'PROJECT',
        mode: 'GENERIC',
        url: GENERIC_PROJECT_LOGO,
        label: `Logo genérico de proyecto: ${nameLabel}`,
        altText: `Logo genérico de ${nameLabel}`,
      };
    case 'BOT':
      return {
        source: 'BOT',
        mode: 'GENERIC',
        url: GENERIC_BOT_LOGO,
        label: `Logo genérico de bot: ${nameLabel}`,
        altText: `Logo genérico de ${nameLabel}`,
      };
  }
}

/**
 * Resolves full Bot Branding presentation policy based on hierarchy:
 * ORGANIZATION -> PROJECT -> BOT (when ALL)
 * or SINGLE selected source.
 */
export function resolveBotBranding(
  bot: Bot,
  project?: AutomationProject,
  organization?: Organization,
  mediaAssets: MediaAsset[] = []
): ResolvedBotBranding {
  const policy: BotBrandingPolicy = bot.brandingPolicy || { displayMode: 'ALL' };

  const orgLogo = resolveEntityLogo(
    'ORGANIZATION',
    organization?.branding,
    organization?.name || 'Organización',
    mediaAssets,
    organization?.id
  );

  const prjLogo = resolveEntityLogo(
    'PROJECT',
    project?.branding,
    project?.name || 'Proyecto',
    mediaAssets,
    organization?.id
  );

  const botLogo = resolveEntityLogo(
    'BOT',
    bot.branding,
    bot.name,
    mediaAssets,
    organization?.id
  );

  if (policy.displayMode === 'SINGLE') {
    const singleSource = policy.singleLogoSource || 'BOT';
    let chosenLogo: ResolvedLogo;

    switch (singleSource) {
      case 'ORGANIZATION':
        chosenLogo = orgLogo;
        break;
      case 'PROJECT':
        chosenLogo = prjLogo;
        break;
      case 'BOT':
      default:
        chosenLogo = botLogo;
        break;
    }

    return {
      displayMode: 'SINGLE',
      singleLogoSource: singleSource,
      logos: [chosenLogo],
    };
  }

  // Official Order in ALL mode: ORGANIZATION -> PROJECT -> BOT
  return {
    displayMode: 'ALL',
    logos: [orgLogo, prjLogo, botLogo],
  };
}
