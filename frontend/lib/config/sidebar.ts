import Icons from "@/components/global/icons";
import { SidebarConfig } from "@/components/global/app-sidebar";

const sidebarConfig: SidebarConfig = {
  brand: {
    title: "MachInsight AI",
    icon: Icons.bot,
    href: "/"
  },
  sections: [
    {
      label: "Features",
      items: [
        {
          title: "Dashboard",
          href: "/dashboard",
          icon: Icons.home,
          description: "Overview and statistics"
        },
        {
          title: "Chat",
          href: "/chat",
          icon: Icons.messageCircle
        },
        {
          title: "Voice Assistant",
          href: "/voice-assistant",
          icon: Icons.mic
        },
        {
          title: "FL Experiments",
          href: "/fl-experiments",
          icon: Icons.activity,
          description: "Federated Learning Dashboard"
        },
      ]
    },
  ]
}

export default sidebarConfig