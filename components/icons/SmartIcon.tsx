"use client";
import { useId } from "react";
import { Target, Bot, Workflow, ShoppingBag, Palette, Film, Code, Megaphone, Search, LineChart, Briefcase, GraduationCap, BookOpen, Users, Award, Trophy, CalendarDays, Presentation, Globe, Clock, Rocket, Layers, Package, Calculator, Receipt, Handshake, ClipboardCheck, MousePointerClick, Eye, Sparkles, Mail, Phone, MapPin, MessageCircleQuestion, type LucideIcon } from "lucide-react";
import { resolveIcon, type IconContext, type IconName, type SmartIconFields } from "@/lib/smart-icons";
const icons: Record<IconName, LucideIcon> = {target:Target,bot:Bot,workflow:Workflow,shopping:ShoppingBag,palette:Palette,film:Film,code:Code,megaphone:Megaphone,search:Search,chart:LineChart,briefcase:Briefcase,education:GraduationCap,book:BookOpen,users:Users,award:Award,trophy:Trophy,calendar:CalendarDays,presentation:Presentation,globe:Globe,clock:Clock,rocket:Rocket,layers:Layers,package:Package,calculator:Calculator,receipt:Receipt,handshake:Handshake,checklist:ClipboardCheck,mouse:MousePointerClick,eye:Eye,sparkles:Sparkles,mail:Mail,phone:Phone,location:MapPin,question:MessageCircleQuestion};
// Inverse luminance removes old white backgrounds and keeps transparent PNG edges.
function TintedImage({src,size}: {src:string;size:number}) {
  const id = `smart-icon-${useId().replace(/[^\w-]/g, "")}`;
  return <span className="relative inline-flex shrink-0" aria-hidden="true" style={{width:size,height:size}}>
    <svg width="0" height="0" className="absolute pointer-events-none" focusable="false"><defs><filter id={id} colorInterpolationFilters="sRGB">
      <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -0.2126 -0.7152 -0.0722 0 1" result="ink"/>
      <feComposite in="ink" in2="SourceAlpha" operator="in" result="mask"/>
      <feFlood floodColor="currentColor" result="theme"/><feComposite in="theme" in2="mask" operator="in"/>
    </filter></defs></svg>
    <img src={src} alt="" width={size} height={size} className="h-full w-full object-contain" style={{filter:`url("#${id}")`}}/>
  </span>;
}
export function SmartIcon({title,context="service",secondary="",fields={},legacyUrl,size=24,className=""}: {title:string;context?:IconContext;secondary?:string;fields?:SmartIconFields;legacyUrl?:string|null;size?:number;className?:string}) {
  const {name,url}=resolveIcon(fields,title,context,secondary,legacyUrl);
  const Icon=icons[name];
  return <span className={`inline-flex shrink-0 items-center justify-center ${className}`} aria-hidden="true">{url ? <TintedImage src={url} size={size}/> : <Icon size={size} strokeWidth={1.65} focusable="false"/>}</span>;
}
