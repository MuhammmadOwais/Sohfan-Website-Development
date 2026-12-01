self.addEventListener("push", (event) => {
  if (!event.data) return;
  let data = {};
  try {
    data = event.data.json();
  } catch {
    data = { notification: { title: "New at SOHFAN", body: event.data.text() } };
  }

  const notification = data.notification || {};
  const title = notification.title || "New at SOHFAN";
  const options = {
    body: notification.body || "Discover our latest addition.",
    icon: "https://res.cloudinary.com/sfjl53dg/image/upload/v1789677644/FeviconWebIcon_em0wje.png",
    data: data.data || {},
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl =
    (event.notification.data && event.notification.data.url) || "/shop";
  event.waitUntil(clients.openWindow(targetUrl));
});
