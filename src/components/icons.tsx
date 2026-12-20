import {
  Bot,
  Cog,
  Cpu,
  Gauge,
  Lightbulb,
  Monitor,
  Package,
  Radar,
  Thermometer,
  Workflow,
  Zap,
  type LucideIcon,
} from "lucide-react";
import type { EquipmentIcon, ServiceIcon } from "@/lib/site";

export const icons: Record<ServiceIcon | EquipmentIcon, LucideIcon> = {
  workflow: Workflow,
  cpu: Cpu,
  lightbulb: Lightbulb,
  package: Package,
  monitor: Monitor,
  bot: Bot,
  gauge: Gauge,
  cog: Cog,
  thermometer: Thermometer,
  radar: Radar,
  zap: Zap,
};
