const {onValueWritten} = require("firebase-functions/v2/database");
const {defineSecret} = require("firebase-functions/params");

const discordWebhookUrl = defineSecret("DISCORD_WEBHOOK_URL");
const statusLabels = {
  new: "Nouvelle",
  preparing: "En préparation",
  ready: "Prête",
  sending: "En cours d’envoi",
  served: "Servie",
  cancelled: "Annulée",
};

function safeText(value, maxLength = 50) {
  return String(value ?? "")
    .replace(/[\\`*_~|>\r\n]/g, " ")
    .slice(0, maxLength);
}

function checkedItemIndexes(order) {
  return Object.entries(order?.checkedItems || {})
    .filter(([, checked]) => checked === true)
    .map(([index]) => index)
    .sort();
}

exports.logOrderChanges = onValueWritten(
  {
    ref: "/orders/{orderId}",
    region: "europe-west1",
    secrets: [discordWebhookUrl],
    retry: true,
  },
  async (event) => {
    const before = event.data.before.val();
    const after = event.data.after.val();
    const order = after || before;
    if (!order) return;

    const orderId = safeText(event.params.orderId, 80);
    const table = safeText(order.table, 30);
    let message;

    if (!before && after) {
      const itemCount = Array.isArray(after.items) ? after.items.length : 0;
      message = `🆕 Nouvelle commande ${orderId} — table ${table} — ${itemCount} plat(s).`;
    } else if (before && !after) {
      message = `🗑️ Commande ${orderId} supprimée — table ${table}.`;
    } else if (before.status !== after.status) {
      const previousStatus = statusLabels[before.status] || "Inconnu";
      const nextStatus = statusLabels[after.status] || "Inconnu";
      message = `🔄 Commande ${orderId} — table ${table} : ${previousStatus} → ${nextStatus}.`;
    } else {
      const previousChecks = checkedItemIndexes(before);
      const nextChecks = checkedItemIndexes(after);
      if (previousChecks.join(",") === nextChecks.join(",")) return;
      const change = nextChecks.length > previousChecks.length ? "plat terminé" : "validation de plat modifiée";
      message = `✅ Commande ${orderId} — table ${table} : ${change} (${nextChecks.length} plat(s) terminé(s)).`;
    }

    const response = await fetch(discordWebhookUrl.value(), {
      method: "POST",
      headers: {"content-type": "application/json"},
      body: JSON.stringify({
        content: message,
        allowed_mentions: {parse: []},
      }),
    });

    if (!response.ok) {
      throw new Error(`Discord webhook returned HTTP ${response.status}`);
    }
  }
);
