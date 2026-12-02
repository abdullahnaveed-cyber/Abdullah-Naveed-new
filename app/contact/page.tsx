import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowDown, ArrowUpRight, Mail, Phone, MapPin, CalendarDays, MessageCircle, Send, Navigation } from "lucide-react";
import { FaFacebookF, FaInstagram, FaLinkedinIn, FaYoutube } from "react-icons/fa";
import { buildMetadata } from "@/lib/seo";
import { breadcrumb } from "@/lib/jsonld";
import { JsonLd } from "@/components/JsonLd";
import { getSettings } from "@/lib/settings";
import { getPage } from "@/lib/pages";
import { ContactForm } from "@/components/forms/ContactForm";
import { EditableSection } from "@/components/EditableSection";
import { contactTopic, googleMapEmbed, httpsLink, mapDirections } from "@/lib/contact-map";
import styles from "./contact.module.css";

export const metadata = buildMetadata({
  title: "Contact",
  description: "Send a message or book a free call about consulting, training, event invitations or project enquiries.",
  path: "/contact",
});
export const revalidate = 60;

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ topic?: string | string[] }> }) {
  const [params, cfg, page] = await Promise.all([searchParams, getSettings(), getPage("contact")]);
  if (page?.visible === false) notFound();
  const defaultTopic = contactTopic(params.topic);
  const cal = httpsLink(process.env.NEXT_PUBLIC_CAL_URL);
  const embed = googleMapEmbed(cfg.contactMapEmbed) ?? googleMapEmbed(process.env.NEXT_PUBLIC_MAP_EMBED_URL);
  const address = cfg.contactMapAddress.trim();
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
    ...(whatsapp ? [{ name: "WhatsApp", detail: "Start a conversation", href: whatsapp, Icon: MessageCircle, external: true }] : []),
  ];
  const interests = [
    { title: "Consulting", text: "Brand strategy, AI marketing and business direction.", href: "/consulting" },
    { title: "Training", text: "Courses and practical digital skills.", href: "/training" },
    { title: "Project enquiries", text: "Creative work and agency collaboration.", href: "/work-with-me" },
    { title: "Event invitations", text: "Workshops, guest sessions and professional engagements.", href: "/activities" },
  ];

  return (
    <div className={styles.page}>
      <JsonLd data={breadcrumb([["Home", "/"], ["Contact", "/contact"]])} />
      <section className={`${styles.hero} mx-auto max-w-7xl px-5 md:px-8`} aria-labelledby="contact-title">
        <nav aria-label="Breadcrumb" className={styles.breadcrumb}><Link href="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page">Contact</span></nav>
        <div className={styles.heroGrid}>
          <div>
            <p className={styles.eyebrow}>CONNECT · COLLABORATE · GROW</p>
            <h1 id="contact-title">Let's start a<br className="hidden sm:block" /> conversation<span className={styles.accent}>.</span></h1>
            <p className={styles.intro}>Have a business challenge, a project in mind, or a question about training? Tell me what you need and let's find the right next step.</p>
            <div className={styles.actions}>
              <a href="#message" className={styles.primary} data-cta="contact-message">Send a message <ArrowDown size={17}/></a>
              <a href="#book" className={styles.secondary} data-cta="contact-call">Book a free call <ArrowUpRight size={17}/></a>
            </div>
          </div>
          <EditableSection id="contact" label="Contact and social">
            <aside className={styles.connect} aria-labelledby="direct-heading">
              <p className={styles.lightLabel}>DIRECT CONTACT</p>
              <h2 id="direct-heading">Let's connect.</h2>
              <div className={styles.channelList}>
                {channels.map(({name, detail, href, Icon, external}) => <a key={name} href={href} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined} className={styles.channel}>
                  <span className={styles.iconBox}><Icon size={21} strokeWidth={1.65} aria-hidden="true"/></span><span className={styles.channelText}><span>{name}</span><strong>{detail}</strong></span><ArrowUpRight size={16} aria-hidden="true"/>
                </a>)}
                {!channels.length && <p className={styles.softText}>Use the contact form below to get in touch.</p>}
              </div>
              {social.length > 0 && <div className={styles.socialBlock}><p className={styles.lightLabel}>FOLLOW ME</p><div className={styles.socials}>{social.map(({name,href,Icon}) => <a key={name} href={href} target="_blank" rel="noopener noreferrer" aria-label={name}><Icon size={17} aria-hidden="true"/></a>)}</div></div>}
            </aside>
          </EditableSection>
        </div>
        <nav aria-label="Contact sections" className={styles.chapters}><a href="#message">Send a message</a><a href="#book">Book a call</a>{(embed || address) && <a href="#location">Find us</a>}<a href="#enquiries">Ways to collaborate</a></nav>
      </section>
      <section className={`${styles.section} ${styles.formSection}`} aria-labelledby="message">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <div className={styles.sectionHead}><p className={styles.eyebrow}>TELL ME WHAT YOU NEED</p><h2 id="message">How can I help?</h2><p>Choose an enquiry topic and share a few details about your goals.</p></div>
          <div className={styles.contactGrid}>
            <div className={styles.formCard}><div className={styles.cardHeading}><span className={styles.badgeIcon}><Send size={23} strokeWidth={1.65}/></span><div><h3>Send a message</h3><p>Fill in the details below.</p></div></div><ContactForm key={defaultTopic} defaultTopic={defaultTopic}/></div>
            <aside className={styles.booking} aria-labelledby="book">
              <div className={styles.cardHeading}><span className={styles.badgeIcon}><CalendarDays size={23} strokeWidth={1.65}/></span><div><h3 id="book">Book a free call</h3><p>Talk through your needs and next steps.</p></div></div>
              {cal ? <><iframe src={cal} title="Book a free consultation" loading="lazy" className={styles.calendar}/><a className={styles.textLink} href={cal} target="_blank" rel="noopener noreferrer">Open booking calendar <ArrowUpRight size={16}/></a></> : <div className={styles.bookingFallback}><h3>Prefer to talk?</h3><p>Send a message and we'll arrange a suitable time.</p><a href="#message" className={styles.primary}>Request a call <ArrowUpRight size={16}/></a></div>}
              <div className={styles.note}><p className={styles.eyebrow}>BEFORE YOU GET IN TOUCH</p><p>A short overview of your goals, questions or project requirements will help us make the conversation more productive.</p></div>
            </aside>
          </div>
        </div>
      </section>
      {(embed || address) && <section id="location" className={`${styles.section} mx-auto max-w-7xl px-5 md:px-8`} aria-labelledby="location-heading">
        <div className={styles.sectionHead}><p className={styles.eyebrow}>LOCATION</p><h2 id="location-heading">Find us</h2></div>
        <div className={styles.mapCard}>
          <div className={styles.mapInfo}><span className={styles.badgeIcon}><MapPin size={25} strokeWidth={1.65}/></span><h3>Office location</h3>{address && <address>{address}</address>}<p>Planning a visit? Please get in touch to arrange a meeting.</p>{directions && <a href={directions} target="_blank" rel="noopener noreferrer" className={styles.primary}><Navigation size={16}/> Get directions <ArrowUpRight size={16}/></a>}</div>
          {embed && <iframe className={styles.map} src={embed} title="Office location on Google Maps" loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen/>}
        </div>
      </section>}
      <section id="enquiries" className={`${styles.section} mx-auto max-w-7xl px-5 md:px-8`} aria-labelledby="enquiry-heading">
        <div className={styles.sectionHead}><p className={styles.eyebrow}>WAYS TO COLLABORATE</p><h2 id="enquiry-heading">Find the right direction</h2></div>
        <div className={styles.interests}>{interests.map((item,index) => <Link key={item.href} href={item.href} className={styles.interest}><span className={styles.interestTop}><span>0{index+1}</span><ArrowUpRight size={21}/></span><h3>{item.title}</h3><p>{item.text}</p></Link>)}</div>
      </section>
    </div>
  );
}
