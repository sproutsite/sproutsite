import type { ThemeComponentProps } from './theme-types.js';

/** Shared markup of every official theme. Internal: not exported by the package. */
export const baseComponents = {
    Layout: new URL(
        '../themes/base/layouts/ThemeLayout/ThemeLayout.astro',
        import.meta.url,
    ),
    Alert: new URL(
        '../themes/base/components/molecules/Alert/Alert.astro',
        import.meta.url,
    ),
    ContentTable: new URL(
        '../themes/base/components/molecules/ContentTable/ContentTable.astro',
        import.meta.url,
    ),
    FoundationSample: new URL(
        '../themes/base/components/molecules/FoundationSample/FoundationSample.astro',
        import.meta.url,
    ),
    Tabs: new URL(
        '../themes/base/components/molecules/Tabs/Tabs.astro',
        import.meta.url,
    ),
    Tab: new URL(
        '../themes/base/components/atoms/Tab/Tab.astro',
        import.meta.url,
    ),
    SelectPanels: new URL(
        '../themes/base/components/molecules/SelectPanels/SelectPanels.astro',
        import.meta.url,
    ),
    SelectPanel: new URL(
        '../themes/base/components/atoms/SelectPanel/SelectPanel.astro',
        import.meta.url,
    ),
    SelectPanelVariant: new URL(
        '../themes/base/components/atoms/SelectPanelVariant/SelectPanelVariant.astro',
        import.meta.url,
    ),
    Card: new URL(
        '../themes/base/components/molecules/Card/Card.astro',
        import.meta.url,
    ),
    CardActions: new URL(
        '../themes/base/components/molecules/CardActions/CardActions.astro',
        import.meta.url,
    ),
    ContentImage: new URL(
        '../themes/base/components/atoms/ContentImage/ContentImage.astro',
        import.meta.url,
    ),
    Eyebrow: new URL(
        '../themes/base/components/atoms/Eyebrow/Eyebrow.astro',
        import.meta.url,
    ),
    Badge: new URL(
        '../themes/base/components/atoms/Badge/Badge.astro',
        import.meta.url,
    ),
    Button: new URL(
        '../themes/base/components/atoms/Button/Button.astro',
        import.meta.url,
    ),
    Icon: new URL(
        '../themes/base/components/atoms/Icon/Icon.astro',
        import.meta.url,
    ),
    Feature: new URL(
        '../themes/base/components/molecules/Feature/Feature.astro',
        import.meta.url,
    ),
    LegalIdentity: new URL(
        '../themes/base/components/molecules/LegalIdentity/LegalIdentity.astro',
        import.meta.url,
    ),
    PrivacyInfrastructure: new URL(
        '../themes/base/components/molecules/PrivacyInfrastructure/PrivacyInfrastructure.astro',
        import.meta.url,
    ),
    Accordion: new URL(
        '../themes/base/components/molecules/Accordion/Accordion.astro',
        import.meta.url,
    ),
    AccordionItem: new URL(
        '../themes/base/components/molecules/AccordionItem/AccordionItem.astro',
        import.meta.url,
    ),
    Steps: new URL(
        '../themes/base/components/molecules/Steps/Steps.astro',
        import.meta.url,
    ),
    Step: new URL(
        '../themes/base/components/molecules/Step/Step.astro',
        import.meta.url,
    ),
    Stats: new URL(
        '../themes/base/components/molecules/Stats/Stats.astro',
        import.meta.url,
    ),
    Stat: new URL(
        '../themes/base/components/molecules/Stat/Stat.astro',
        import.meta.url,
    ),
    Timeline: new URL(
        '../themes/base/components/molecules/Timeline/Timeline.astro',
        import.meta.url,
    ),
    TimelineItem: new URL(
        '../themes/base/components/molecules/TimelineItem/TimelineItem.astro',
        import.meta.url,
    ),
    Avatar: new URL(
        '../themes/base/components/atoms/Avatar/Avatar.astro',
        import.meta.url,
    ),
    TeamMember: new URL(
        '../themes/base/components/molecules/TeamMember/TeamMember.astro',
        import.meta.url,
    ),
    Testimonial: new URL(
        '../themes/base/components/molecules/Testimonial/Testimonial.astro',
        import.meta.url,
    ),
    Mockup: new URL(
        '../themes/base/components/molecules/Mockup/Mockup.astro',
        import.meta.url,
    ),
    Gallery: new URL(
        '../themes/base/components/molecules/Gallery/Gallery.astro',
        import.meta.url,
    ),
    GalleryImage: new URL(
        '../themes/base/components/molecules/GalleryImage/GalleryImage.astro',
        import.meta.url,
    ),
    Carousel: new URL(
        '../themes/base/components/molecules/Carousel/Carousel.astro',
        import.meta.url,
    ),
    CarouselImage: new URL(
        '../themes/base/components/molecules/CarouselImage/CarouselImage.astro',
        import.meta.url,
    ),
    MapEmbed: new URL(
        '../themes/base/components/molecules/MapEmbed/MapEmbed.astro',
        import.meta.url,
    ),
    VideoEmbed: new URL(
        '../themes/base/components/molecules/VideoEmbed/VideoEmbed.astro',
        import.meta.url,
    ),
    ColorSwatch: new URL(
        '../themes/base/components/atoms/ColorSwatch/ColorSwatch.astro',
        import.meta.url,
    ),
    CallToAction: new URL(
        '../themes/base/components/molecules/CallToAction/CallToAction.astro',
        import.meta.url,
    ),
    LogoStrip: new URL(
        '../themes/base/components/molecules/LogoStrip/LogoStrip.astro',
        import.meta.url,
    ),
    LogoStripItem: new URL(
        '../themes/base/components/molecules/LogoStripItem/LogoStripItem.astro',
        import.meta.url,
    ),
    ContactCard: new URL(
        '../themes/base/components/molecules/ContactCard/ContactCard.astro',
        import.meta.url,
    ),
    OpeningTime: new URL(
        '../themes/base/components/molecules/OpeningTime/OpeningTime.astro',
        import.meta.url,
    ),
    EmbedConsent: new URL(
        '../themes/base/components/molecules/EmbedConsent/EmbedConsent.astro',
        import.meta.url,
    ),
    Pricing: new URL(
        '../themes/base/components/molecules/Pricing/Pricing.astro',
        import.meta.url,
    ),
    PricingPlan: new URL(
        '../themes/base/components/molecules/PricingPlan/PricingPlan.astro',
        import.meta.url,
    ),
    Column: new URL(
        '../themes/base/components/layout/Column/Column.astro',
        import.meta.url,
    ),
    Columns: new URL(
        '../themes/base/components/layout/Columns/Columns.astro',
        import.meta.url,
    ),
    Header: new URL(
        '../themes/base/components/organisms/Header/Header.astro',
        import.meta.url,
    ),
    Footer: new URL(
        '../themes/base/components/organisms/Footer/Footer.astro',
        import.meta.url,
    ),
    Hero: new URL(
        '../themes/base/components/organisms/Hero/Hero.astro',
        import.meta.url,
    ),
    PageTitle: new URL(
        '../themes/base/components/organisms/PageTitle/PageTitle.astro',
        import.meta.url,
    ),
    Section: new URL(
        '../themes/base/components/organisms/Section/Section.astro',
        import.meta.url,
    ),
    BlogIndex: new URL(
        '../themes/base/components/organisms/BlogIndex/BlogIndex.astro',
        import.meta.url,
    ),
    BlogPost: new URL(
        '../themes/base/components/organisms/BlogPost/BlogPost.astro',
        import.meta.url,
    ),
    ErrorPage: new URL(
        '../themes/base/layouts/ErrorPage/ErrorPage.astro',
        import.meta.url,
    ),
    BrandLogo: new URL(
        '../themes/base/components/atoms/BrandLogo/BrandLogo.astro',
        import.meta.url,
    ),
    HeroBackground: new URL(
        '../themes/base/components/atoms/HeroBackground/HeroBackground.astro',
        import.meta.url,
    ),
    LanguageSwitcher: new URL(
        '../themes/base/components/molecules/LanguageSwitcher/LanguageSwitcher.astro',
        import.meta.url,
    ),
} satisfies Record<keyof ThemeComponentProps, URL>;

/**
 * Internal, not selectable base of the official themes. It supplies all
 * components, the palette mapping and the shared stylesheet; official themes
 * extend it and add only their own visual identity.
 */
export const baseTheme = {
    name: 'base',
    colors: 'default',
    styles: [new URL('../themes/base/styles/base.css', import.meta.url)],
    components: baseComponents,
} as const;
