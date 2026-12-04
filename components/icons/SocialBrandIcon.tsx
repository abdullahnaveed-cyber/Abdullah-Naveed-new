import { FaYoutube, FaWhatsapp, FaFacebookF, FaInstagram, FaLinkedinIn, FaXTwitter, FaTiktok, FaGithub } from 'react-icons/fa6';
import type { SocialId } from '@/lib/social-icon-policy';
const brands={youtube:FaYoutube,whatsapp:FaWhatsapp,facebook:FaFacebookF,instagram:FaInstagram,linkedin:FaLinkedinIn,x:FaXTwitter,tiktok:FaTiktok,github:FaGithub};
export function SocialBrandIcon({id,asset='',size=16}:{id:SocialId;asset?:string;size?:number}){
  const Icon=brands[id];
  if(asset){const mask=`url("${asset}")`;return <span aria-hidden="true" style={{display:'inline-block',flexShrink:0,width:size,height:size,backgroundColor:'currentColor',maskImage:mask,WebkitMaskImage:mask,maskSize:'contain',WebkitMaskSize:'contain',maskPosition:'center',WebkitMaskPosition:'center',maskRepeat:'no-repeat',WebkitMaskRepeat:'no-repeat'}}/>;}
  return <Icon size={size} aria-hidden="true"/>;
}
