import { PublicGeoSection } from "@/components/seo/PublicGeoSection";
import { getPublicEntity } from "@/lib/public-entity";
import { getPublicAppointmentSchedule } from "@/lib/appointments";
import { dateAt } from "@/lib/appointment-config";
import { AppointmentForm } from "@/components/appointments/AppointmentForm";
import { getIntegrationOptions } from "@/lib/integrations";
import { enabled } from "@/lib/integration-config";
import { SiteText } from "@/components/edit/SiteText";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowDown, ArrowUpRight, Mail, Phone, MapPin, CalendarDays, WhatsApp, Send, Navigation } from "@/components/icons/FilledIcons";
import { FaFacebookF, FaInstagram, FaLinkedinIn, FaYoutube } from "react-icons/fa";
import { buildPageMetadata } from "@/lib/page-seo";
import { breadcrumb, contactPageLd } from "@/lib/jsonld";
import { JsonLd } from "@/components/JsonLd";
import { getSettings } from "@/lib/settings";
import { getPage } from "@/lib/pages";
import { ContactForm } from "@/components/forms/ContactForm";
import { EditableSection } from "@/components/EditableSection";
import { contactTopic, googleMapEmbed, httpsLink, mapDirections } from "@/lib/contact-map";
import styles from "./contact.module.css";

export async function generateMetadata() { return buildPageMetadata("contact"); }
export const revalidate = 60;

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ topic?: string | string[] }> }) {
  const [params, cfg, page, integrations, schedule, entity] = await Promise.all([searchParams, getSettings(), getPage("contact"),getIntegrationOptions(), getPublicAppointmentSchedule(),getPublicEntity()]);
  if (page?.visible === false) notFound();
  const defaultTopic = contactTopic(params.topic);
  const cal = schedule && !schedule.enabled && enabled(integrations,"calendar") ? httpsLink(integrations.calendarUrl ?? process.env.NEXT_PUBLIC_CAL_URL) : undefined;
  const embed = enabled(integrations,"maps") ? (googleMapEmbed(cfg.contactMapEmbed) ?? googleMapEmbed(process.env.NEXT_PUBLIC_MAP_EMBED_URL)) : undefined;
  const address = enabled(integrations,"maps") ? cfg.contactMapAddress.trim() : "";
  const directions = mapDirections(address);
  const whatsapp = httpsLink(cfg.whatsapp);
  const email = cfg.email.trim();
  const phone = cfg.phone.trim();
  const phoneHref = phone ? `tel:${phone.replace(/[^\d+]/g, "")}` : undefined;
  const social = [
    { name: "Instagram", href: httpsLink(cfg.instagram), Icon: FaInstagram },
    { name: "LinkedIn", href: httpsLink(cfg.linkedin), Icon: FaLinkedinIn },
    { name: "Facebook", href: httpsLink(cfg.facebook), Icon: FaFacebookF },
    { name: "YouTube", href: httpsLink(cfg.youtube), Icon: FaYoutube },
  ].filter(s => s.href);
  const channels = [
    ...(email ? [{ name: "Email", detail: email, href: `mailto:${email}`, Icon: Mail, external: false }] : []),
    ...(phoneHref ? [{ name: "Phone", detail: phone, href: phoneHref, Icon: Phone, external: false }] : []),
    ...(whatsapp ? [{ name: "WhatsApp", detail: cfg.copy_contact_channels_start_a_conversation, href: whatsapp, Icon: WhatsApp, external: true }] : []),
  ];
  const interests = [
    { title: cfg.copy_contact_interests_consulting, text: cfg.copy_contact_interests_brand_strategy_ai_marketing_and_business_direction, href: "/consulting" },
    { title: cfg.copy_contact_interests_training, text: cfg.copy_contact_interests_courses_and_practical_digital_skills, href: "/training" },
    { title: cfg.copy_contact_interests_project_enquiries, text: cfg.copy_contact_interests_creative_work_and_agency_collaboration, href: "/work-with-me" },
    { title: cfg.copy_contact_interests_event_invitations, text: cfg.copy_contact_interests_workshops_guest_sessions_and_professional_engagements, href: "/activities" },
  ];

  return (
    <div className={styles.page}>
      <JsonLd data={breadcrumb([["Home", "/"], ["Contact", "/contact"]])} />
      <JsonLd data={contactPageLd(address)} />
      <section className={`${styles.hero} mx-auto max-w-7xl px-5 md:px-8 site-page-hero`} aria-labelledby="contact-title">
        <nav aria-label="Breadcrumb" className={`${styles.breadcrumb} site-page-hero-breadcrumb`}><Link href="/"><SiteText name="copy_contact_contact_title_home" /></Link><span aria-hidden="true">/</span><span aria-current="page"><SiteText name="copy_contact_contact_title_contact" /></span></nav>
        <div className={`${styles.heroGrid} site-page-hero-grid`}>
          <div>
            <p className={`${styles.eyebrow} site-page-hero-eyebrow`}><SiteText name="copy_contact_contact_title_connect_collaborate_grow" /></p>
            <h1 id="contact-title"><SiteText name="copy_contact_contact_title_let_s_start_a" /><br className="hidden sm:block" /> {" "}<SiteText name="copy_contact_contact_title_conversation" /><span className={styles.accent}>.</span></h1>
            <p className={`${styles.intro} site-page-hero-intro`}><SiteText name="copy_contact_contact_title_have_a_business_challenge_a_project_in_mind_or_a_quest" /></p>
            <div className={`${styles.actions} site-page-hero-actions`}>
              <a href="#message" className={styles.primary} data-cta="contact-message"><SiteText name="copy_contact_contact_title_send_a_message" />{" "}<ArrowDown size={17}/></a>
              <a href="#book" className={styles.secondary} data-cta="contact-call"><SiteText name="copy_contact_contact_title_book_a_free_call" />{" "}<ArrowUpRight size={17}/></a>
            </div>
          </div>
          <EditableSection id="contact" label="Contact and social">
            <aside className={`${styles.connect} site-page-hero-panel`} aria-labelledby="direct-heading">
              <p className={styles.lightLabel}><SiteText name="copy_contact_contact_direct_contact" /></p>
              <h2 id="direct-heading"><SiteText name="copy_contact_contact_let_s_connect" /></h2>
              <div className={styles.channelList}>
                {channels.map(({name, detail, href, Icon, external}) => <a key={name} href={href} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined} className={styles.channel}>
                  <span className={styles.iconBox}><Icon size={21} aria-hidden="true"/></span><span className={styles.channelText}><span>{name}</span><strong>{detail}</strong></span><ArrowUpRight size={16} aria-hidden="true"/>
                </a>)}
                {!channels.length && <p className={styles.softText}><SiteText name="copy_contact_contact_use_the_contact_form_below_to_get_in_touch" /></p>}
              </div>
              {social.length > 0 && <div className={styles.socialBlock}><p className={styles.lightLabel}><SiteText name="copy_contact_contact_follow_me" /></p><div className={styles.socials}>{social.map(({name,href,Icon}) => <a key={name} href={href} target="_blank" rel="noopener noreferrer" aria-label={name}><Icon size={17} aria-hidden="true"/></a>)}</div></div>}
            </aside>
          </EditableSection>
        </div>
        {entity.areas.length>0 && <div className="mt-6 rounded-2xl border p-4"><h2 className="text-sm font-semibold">Service areas</h2><ul className="mt-3 flex flex-wrap gap-2">{entity.areas.map(area=><li key={area} className="rounded-full border px-3 py-1 text-sm">{area}</li>)}</ul></div>}
        <nav aria-label="Contact sections" className={styles.chapters}><a href="#message"><SiteText name="copy_contact_contact_title_send_a_message" /></a><a href="#book"><SiteText name="copy_contact_contact_title_book_a_call" /></a>{(embed || address) && <a href="#location"><SiteText name="copy_contact_contact_title_find_us" /></a>}<a href="#enquiries"><SiteText name="copy_contact_contact_title_ways_to_collaborate" /></a></nav>
      </section>
      <section className={`${styles.section} ${styles.formSection}`} aria-labelledby="message">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <div className={styles.sectionHead}><p className={styles.eyebrow}><SiteText name="copy_contact_message_tell_me_what_you_need" /></p><h2 id="message"><SiteText name="copy_contact_message_how_can_i_help" /></h2><p><SiteText name="copy_contact_message_choose_an_enquiry_topic_and_share_a_few_details_about_" /></p></div>
          <div className={styles.contactGrid}>
            <div className={styles.formCard}><div className={styles.cardHeading}><span className={styles.badgeIcon}><Send size={23}/></span><div><h3><SiteText name="copy_contact_message_send_a_message" /></h3><p><SiteText name="copy_contact_message_fill_in_the_details_below" /></p></div></div><ContactForm key={defaultTopic} defaultTopic={defaultTopic}/></div>
            <aside className={styles.booking} aria-labelledby="book">
              <div className={styles.cardHeading}><span className={styles.badgeIcon}><CalendarDays size={23}/></span><div><h3 id="book"><SiteText name="copy_contact_message_book_a_free_call" /></h3><p><SiteText name="copy_contact_message_talk_through_your_needs_and_next_steps" /></p></div></div>
              {schedule?.enabled ? <AppointmentForm first={dateAt()} last={dateAt(Date.now(),schedule.horizon)} duration={schedule.duration}/> : cal ? <><iframe src={cal} title="Book a free consultation" loading="lazy" className={styles.calendar}/><a className={styles.textLink} href={cal} target="_blank" rel="noopener noreferrer"><SiteText name="copy_contact_message_open_booking_calendar" />{" "}<ArrowUpRight size={16}/></a></> : <div className={styles.bookingFallback}><h3><SiteText name="copy_contact_message_prefer_to_talk" /></h3><p><SiteText name="copy_contact_message_send_a_message_and_we_ll_arrange_a_suitable_time" /></p><a href="#message" className={styles.primary}><SiteText name="copy_contact_message_request_a_call" />{" "}<ArrowUpRight size={16}/></a></div>}
              <div className={styles.note}><p className={styles.eyebrow}><SiteText name="copy_contact_message_before_you_get_in_touch" /></p><p><SiteText name="copy_contact_message_a_short_overview_of_your_goals_questions_or_project_re" /></p></div>
            </aside>
          </div>
        </div>
      </section>
      {(embed || address) && <section id="location" className={`${styles.section} mx-auto max-w-7xl px-5 md:px-8`} aria-labelledby="location-heading">
        <div className={styles.sectionHead}><p className={styles.eyebrow}><SiteText name="copy_contact_location_location" /></p><h2 id="location-heading"><SiteText name="copy_contact_location_find_us" /></h2></div>
        <div className={styles.mapCard}>
          <div className={styles.mapInfo}><span className={styles.badgeIcon}><MapPin size={25}/></span><h3><SiteText name="copy_contact_location_office_location" /></h3>{address && <address>{address}</address>}<p><SiteText name="copy_contact_location_planning_a_visit_please_get_in_touch_to_arrange_a_meet" /></p>{directions && <a href={directions} target="_blank" rel="noopener noreferrer" className={styles.primary}><Navigation size={16}/> {" "}<SiteText name="copy_contact_location_get_directions" />{" "}<ArrowUpRight size={16}/></a>}</div>
          {embed && <iframe className={styles.map} src={embed} title="Office location on Google Maps" loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen/>}
        </div>
      </section>}
      <section id="enquiries" className={`${styles.section} mx-auto max-w-7xl px-5 md:px-8`} aria-labelledby="enquiry-heading">
        <div className={styles.sectionHead}><p className={styles.eyebrow}><SiteText name="copy_contact_enquiries_ways_to_collaborate" /></p><h2 id="enquiry-heading"><SiteText name="copy_contact_enquiries_find_the_right_direction" /></h2></div>
        <div className={styles.interests}>{interests.map((item,index) => <Link key={item.href} href={item.href} className={styles.interest}><span className={styles.interestTop}><span>0{index+1}</span><ArrowUpRight size={21}/></span><h3>{item.title}</h3><p>{item.text}</p></Link>)}</div>
      </section>
    
      <PublicGeoSection pageKey="contact" />
    </div>
  );
}
