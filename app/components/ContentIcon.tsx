import type { SVGProps } from "react";
import type { IconName } from "@/lib/content";
import {
  BadgeIcon,
  BoxIcon,
  DiamondIcon,
  FactoryIcon,
  GlobeIcon,
  HandshakeIcon,
  LayersIcon,
  ScissorsIcon,
  SlidersIcon,
  UsersIcon,
  VerifiedIcon,
  GiftIcon,
  HandsIcon,
  HeartIcon,
  HideIcon,
  LeafIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
  ShieldIcon,
  StarIcon,
} from "./Icons";

export const CONTENT_ICONS: Record<IconName, { label: string; Icon: (p: SVGProps<SVGSVGElement>) => React.ReactNode }> = {
  hide: { label: "Leather", Icon: HideIcon },
  hands: { label: "Hands", Icon: HandsIcon },
  shield: { label: "Shield", Icon: ShieldIcon },
  gift: { label: "Gift", Icon: GiftIcon },
  leaf: { label: "Leaf", Icon: LeafIcon },
  badge: { label: "Badge", Icon: BadgeIcon },
  heart: { label: "Heart", Icon: HeartIcon },
  star: { label: "Star", Icon: StarIcon },
  pin: { label: "Location", Icon: MapPinIcon },
  phone: { label: "Phone", Icon: PhoneIcon },
  mail: { label: "Mail", Icon: MailIcon },
  verified: { label: "Verified", Icon: VerifiedIcon },
  box: { label: "Box", Icon: BoxIcon },
  globe: { label: "Globe", Icon: GlobeIcon },
  diamond: { label: "Diamond", Icon: DiamondIcon },
  layers: { label: "Layers", Icon: LayersIcon },
  scissors: { label: "Scissors", Icon: ScissorsIcon },
  handshake: { label: "Handshake", Icon: HandshakeIcon },
  sliders: { label: "Sliders", Icon: SlidersIcon },
  factory: { label: "Factory", Icon: FactoryIcon },
  users: { label: "People", Icon: UsersIcon },
};

/** One of the icons the admin can pick for highlights and promises. */
export default function ContentIcon({ name, ...props }: { name: IconName } & SVGProps<SVGSVGElement>) {
  const { Icon } = CONTENT_ICONS[name] ?? CONTENT_ICONS.hide;
  return <Icon {...props} />;
}
