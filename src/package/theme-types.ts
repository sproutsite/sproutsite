import type { ComponentProps } from 'astro/types';
import type { SiteConfig } from '../lib/sproutsite/types.js';
import type { BreadcrumbItem } from '../lib/sproutsite/breadcrumbs.js';
import type { ArticleMetadata } from '../lib/sproutsite/structured-data.js';

export interface ThemeLayoutProps {
    site: SiteConfig;
    route: string;
    layout: 'default' | 'landing';
}
export interface DocumentProps {
    site: SiteConfig;
    title: string;
    description: string;
    route: string;
    layout?: 'default' | 'landing';
    noindex?: boolean;
    article?: ArticleMetadata;
    /** Visible breadcrumb trail of parent pages, described as `BreadcrumbList` JSON-LD. */
    breadcrumbs?: BreadcrumbItem[];
}
export interface ErrorPageProps {
    status: 404 | 500;
    site: SiteConfig;
    copy: ReturnType<typeof import('./error-copy.js').errorCopy>;
}
/** Public props match the documented content API, including rendered Content slots. */
export interface ThemeComponentProps {
    Layout: ComponentProps<
        typeof import('../themes/base/layouts/ThemeLayout/ThemeLayout.astro').default
    >;
    Alert: ComponentProps<
        typeof import('../themes/base/components/molecules/Alert/Alert.astro').default
    >;
    ContentTable: ComponentProps<
        typeof import('../themes/base/components/molecules/ContentTable/ContentTable.astro').default
    >;
    FoundationSample: ComponentProps<
        typeof import('../themes/base/components/molecules/FoundationSample/FoundationSample.astro').default
    >;
    Tabs: ComponentProps<
        typeof import('../themes/base/components/molecules/Tabs/Tabs.astro').default
    >;
    Tab: ComponentProps<
        typeof import('../themes/base/components/atoms/Tab/Tab.astro').default
    >;
    SelectPanels: ComponentProps<
        typeof import('../themes/base/components/molecules/SelectPanels/SelectPanels.astro').default
    >;
    SelectPanel: ComponentProps<
        typeof import('../themes/base/components/atoms/SelectPanel/SelectPanel.astro').default
    >;
    SelectPanelVariant: ComponentProps<
        typeof import('../themes/base/components/atoms/SelectPanelVariant/SelectPanelVariant.astro').default
    >;
    Card: ComponentProps<
        typeof import('../themes/base/components/molecules/Card/Card.astro').default
    >;
    CardActions: ComponentProps<
        typeof import('../themes/base/components/molecules/CardActions/CardActions.astro').default
    >;
    ContentImage: ComponentProps<
        typeof import('../themes/base/components/atoms/ContentImage/ContentImage.astro').default
    >;
    Eyebrow: ComponentProps<
        typeof import('../themes/base/components/atoms/Eyebrow/Eyebrow.astro').default
    >;
    Badge: ComponentProps<
        typeof import('../themes/base/components/atoms/Badge/Badge.astro').default
    >;
    Button: ComponentProps<
        typeof import('../themes/base/components/atoms/Button/Button.astro').default
    >;
    Icon: ComponentProps<
        typeof import('../themes/base/components/atoms/Icon/Icon.astro').default
    >;
    Feature: ComponentProps<
        typeof import('../themes/base/components/molecules/Feature/Feature.astro').default
    >;
    LegalIdentity: ComponentProps<
        typeof import('../themes/base/components/molecules/LegalIdentity/LegalIdentity.astro').default
    >;
    PrivacyInfrastructure: ComponentProps<
        typeof import('../themes/base/components/molecules/PrivacyInfrastructure/PrivacyInfrastructure.astro').default
    >;
    Accordion: ComponentProps<
        typeof import('../themes/base/components/molecules/Accordion/Accordion.astro').default
    >;
    AccordionItem: ComponentProps<
        typeof import('../themes/base/components/molecules/AccordionItem/AccordionItem.astro').default
    >;
    Steps: ComponentProps<
        typeof import('../themes/base/components/molecules/Steps/Steps.astro').default
    >;
    Step: ComponentProps<
        typeof import('../themes/base/components/molecules/Step/Step.astro').default
    >;
    Stats: ComponentProps<
        typeof import('../themes/base/components/molecules/Stats/Stats.astro').default
    >;
    Stat: ComponentProps<
        typeof import('../themes/base/components/molecules/Stat/Stat.astro').default
    >;
    Timeline: ComponentProps<
        typeof import('../themes/base/components/molecules/Timeline/Timeline.astro').default
    >;
    TimelineItem: ComponentProps<
        typeof import('../themes/base/components/molecules/TimelineItem/TimelineItem.astro').default
    >;
    Avatar: ComponentProps<
        typeof import('../themes/base/components/atoms/Avatar/Avatar.astro').default
    >;
    TeamMember: ComponentProps<
        typeof import('../themes/base/components/molecules/TeamMember/TeamMember.astro').default
    >;
    Testimonial: ComponentProps<
        typeof import('../themes/base/components/molecules/Testimonial/Testimonial.astro').default
    >;
    Mockup: ComponentProps<
        typeof import('../themes/base/components/molecules/Mockup/Mockup.astro').default
    >;
    Gallery: ComponentProps<
        typeof import('../themes/base/components/molecules/Gallery/Gallery.astro').default
    >;
    GalleryImage: ComponentProps<
        typeof import('../themes/base/components/molecules/GalleryImage/GalleryImage.astro').default
    >;
    Carousel: ComponentProps<
        typeof import('../themes/base/components/molecules/Carousel/Carousel.astro').default
    >;
    CarouselImage: ComponentProps<
        typeof import('../themes/base/components/molecules/CarouselImage/CarouselImage.astro').default
    >;
    MapEmbed: ComponentProps<
        typeof import('../themes/base/components/molecules/MapEmbed/MapEmbed.astro').default
    >;
    VideoEmbed: ComponentProps<
        typeof import('../themes/base/components/molecules/VideoEmbed/VideoEmbed.astro').default
    >;
    ColorSwatch: ComponentProps<
        typeof import('../themes/base/components/atoms/ColorSwatch/ColorSwatch.astro').default
    >;
    CallToAction: ComponentProps<
        typeof import('../themes/base/components/molecules/CallToAction/CallToAction.astro').default
    >;
    LogoStrip: ComponentProps<
        typeof import('../themes/base/components/molecules/LogoStrip/LogoStrip.astro').default
    >;
    LogoStripItem: ComponentProps<
        typeof import('../themes/base/components/molecules/LogoStripItem/LogoStripItem.astro').default
    >;
    ContactCard: ComponentProps<
        typeof import('../themes/base/components/molecules/ContactCard/ContactCard.astro').default
    >;
    OpeningTime: ComponentProps<
        typeof import('../themes/base/components/molecules/OpeningTime/OpeningTime.astro').default
    >;
    EmbedConsent: ComponentProps<
        typeof import('../themes/base/components/molecules/EmbedConsent/EmbedConsent.astro').default
    >;
    Pricing: ComponentProps<
        typeof import('../themes/base/components/molecules/Pricing/Pricing.astro').default
    >;
    PricingPlan: ComponentProps<
        typeof import('../themes/base/components/molecules/PricingPlan/PricingPlan.astro').default
    >;
    Column: ComponentProps<
        typeof import('../themes/base/components/layout/Column/Column.astro').default
    >;
    Columns: ComponentProps<
        typeof import('../themes/base/components/layout/Columns/Columns.astro').default
    >;
    Header: ComponentProps<
        typeof import('../themes/base/components/organisms/Header/Header.astro').default
    >;
    Footer: ComponentProps<
        typeof import('../themes/base/components/organisms/Footer/Footer.astro').default
    >;
    Hero: ComponentProps<
        typeof import('../themes/base/components/organisms/Hero/Hero.astro').default
    >;
    PageTitle: ComponentProps<
        typeof import('../themes/base/components/organisms/PageTitle/PageTitle.astro').default
    >;
    Section: ComponentProps<
        typeof import('../themes/base/components/organisms/Section/Section.astro').default
    >;
    BlogIndex: ComponentProps<
        typeof import('../themes/base/components/organisms/BlogIndex/BlogIndex.astro').default
    >;
    BlogPost: ComponentProps<
        typeof import('../themes/base/components/organisms/BlogPost/BlogPost.astro').default
    >;
    ErrorPage: ComponentProps<
        typeof import('../themes/base/layouts/ErrorPage/ErrorPage.astro').default
    >;
    BrandLogo: ComponentProps<
        typeof import('../themes/base/components/atoms/BrandLogo/BrandLogo.astro').default
    >;
    HeroBackground: ComponentProps<
        typeof import('../themes/base/components/atoms/HeroBackground/HeroBackground.astro').default
    >;
    LanguageSwitcher: ComponentProps<
        typeof import('../themes/base/components/molecules/LanguageSwitcher/LanguageSwitcher.astro').default
    >;
}
export type ThemeProps<K extends keyof ThemeComponentProps> =
    ThemeComponentProps[K];
