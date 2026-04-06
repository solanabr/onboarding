interface LeadNotification {
  name: string;
  email: string;
  phone: string;
  intent: string;
  locale: string;
  discord?: string;
  twitter?: string;
  telegram?: string;
  instagram?: string;
  howHeard?: string;
  event?: string;
  onboardedByMember?: string;
  cryptoExperience?: string;
}

export async function notifyNewLead(lead: LeadNotification): Promise<void> {
  const webhookUrl = process.env.DISCORD_WEBHOOK_URL;
  if (!webhookUrl) return;

  const socials: string[] = [];
  if (lead.discord) socials.push(`Discord: **${lead.discord}**`);
  if (lead.twitter)
    socials.push(
      `Twitter: [${lead.twitter}](https://twitter.com/${lead.twitter.replace(/^@/, "")})`
    );
  if (lead.telegram)
    socials.push(
      `Telegram: [${lead.telegram}](https://t.me/${lead.telegram.replace(/^@/, "")})`
    );
  if (lead.instagram)
    socials.push(
      `Instagram: [${lead.instagram}](https://instagram.com/${lead.instagram.replace(/^@/, "")})`
    );

  const embed = {
    title: "🚀 Novo Lead — Solana Onboarding",
    color: 0x00d18b,
    fields: [
      { name: "👤 Nome", value: lead.name, inline: true },
      { name: "📧 Email", value: lead.email, inline: true },
      { name: "📞 Telefone", value: lead.phone, inline: true },
      { name: "🎯 Interesse", value: lead.intent || "—", inline: true },
      { name: "💎 Crypto Exp.", value: lead.cryptoExperience || "—", inline: true },
      { name: "🌐 Idioma", value: lead.locale, inline: true },
      {
        name: "📱 Redes Sociais",
        value: socials.length > 0 ? socials.join("\n") : "Nenhuma",
        inline: false,
      },
      ...(lead.howHeard
        ? [{ name: "🔍 Como conheceu", value: lead.howHeard, inline: true }]
        : []),
      ...(lead.event
        ? [{ name: "🎪 Evento", value: lead.event, inline: true }]
        : []),
      ...(lead.onboardedByMember
        ? [{ name: "🤝 Indicado por", value: lead.onboardedByMember, inline: true }]
        : []),
    ],
    timestamp: new Date().toISOString(),
  };

  await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ embeds: [embed] }),
  });
}

/**
 * Notify Discord when a user requests data deletion (LGPD).
 * This ensures deletion requests are NEVER silently discarded.
 */
export async function notifyDataDeletion(email: string, found: boolean): Promise<void> {
  const webhookUrl = process.env.DISCORD_WEBHOOK_URL;
  if (!webhookUrl) return;

  const embed = {
    title: "🗑️ LGPD — Solicitação de Exclusão de Dados",
    color: found ? 0xff4444 : 0xff9900,
    fields: [
      { name: "📧 Email", value: email, inline: true },
      { name: "📋 Status", value: found ? "✅ Dados deletados" : "⚠️ Email não encontrado", inline: true },
    ],
    timestamp: new Date().toISOString(),
  };

  await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ embeds: [embed] }),
  });
}
