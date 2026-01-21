export interface FooterLink {
  href: string
  label: string
}

export interface FooterSection {
  title: string
  links: FooterLink[]
}

export interface FooterConfig {
  brand: {
    title: string
    description: string
  }
  sections: FooterSection[]
  copyright: string
}

export const footerConfig: FooterConfig = {
  brand: {
    title: "MachInsight AI",
    description: "A privacy-preserving federated predictive-maintenance system."
  },
  sections: [
    {
      title: "Platform",
      links: [
        { href: "/chat", label: "Chat" },
        { href: "/dashboard", label: "Dashboard" },
      ]
    },
    {
      title: "Legal",
      links: [
        { href: "#", label: "Privacy Policy" },
        { href: "#", label: "Terms of Service" },
      ]
    }
  ],
  copyright: `© ${new Date().getFullYear()} MachInsight AI. All rights reserved.`
}
