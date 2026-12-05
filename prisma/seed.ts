import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { WAIT_NOTE, seatNote, suggestNote } from "../src/lib/constants";
import { PERMISSIONS, STAFF_EXCLUDED, USER_PERMISSIONS } from "../src/lib/permissions";
import { addDaysISO, todayISO, zonedDateTime } from "../src/lib/time";

const prisma = new PrismaClient();

function at(day: string, time: string, minutes: number) {
  const start = zonedDateTime(day, time);
  if (!start) throw new Error(`Could not build ${day} ${time}`);
  return { start, end: new Date(start.getTime() + minutes * 60 * 1000) };
}

const roomPost = [
  "Friday service at Harbor & Rye starts when Chris Daley prints the book, not when the first guest walks in. The floor has forty-four seats: two at each bar stool pair, the window deuce, the banquette, three four-tops, Harbor 6, the Rye Room, and the Family table.",
  "A party of two does not take Harbor 6 if Bar 1 is open. The host rule sorts active tables by seat count and then by name, and it keeps the first one that is free from the start of the hold until the end. Requested and seated reservations block a table. A completed dinner, a cancellation, and a no-show do not.",
  "If the Family table is already out, a second party of ten stays requested. The note on the book says no table is free. We do not invent a seat, and we do not split that party across the bar unless they call and ask for two reservations.",
  "Auto-seat is a switch on the desk. When it is on, a fitting table is marked seated as soon as the rule finds it. When it is off, the same table is only suggested and the status stays requested until a host confirms. Either way, the check runs on the server, not in the browser.",
  "Last seating is 9:00. A 90-minute hold that would run past 10:30 is refused. The side door stays open for pickup of the food menu. Cocktails stay in the room.",
].join("\n\n");

const codPost = [
  "The winter cod spends the afternoon in a cast-iron pan with brown butter, lemon, and a handful of rye crumbs. Elena Voss started plating it this way after a cold week in 2019, when the harbor boats were late and the hearth was the only reliable heat in the building.",
  "The same fish is on the pickup list after 4:00 if it is still marked available. The price the guest sees is the price the server stores, in cents, on the order line. If the menu changes later in the night, yesterday's ticket does not move.",
  "A glass of rye is not on that list. June Pell pours it at the bar. The old fashioned is on the printed menu as in the room only, which is the unavailable flag. Coffee and ginger beer can leave in the bag.",
  "If you are collecting a cod, use the name on the order. The wharf-side door is the pickup window. There is no courier and no card form on this desk. You pay when the bag is in your hand, at the total already written on the ticket.",
].join("\n\n");

async function main() {
  await prisma.orderLine.deleteMany();
  await prisma.order.deleteMany();
  await prisma.job.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.reservation.deleteMany();
  await prisma.menuItem.deleteMany();
  await prisma.table.deleteMany();
  await prisma.contactMessage.deleteMany();
  await prisma.rolePermission.deleteMany();
  await prisma.user.deleteMany();
  await prisma.permission.deleteMany();
  await prisma.role.deleteMany();
  await prisma.mediaAsset.deleteMany();
  await prisma.setting.deleteMany();
  await prisma.blogPost.deleteMany();
  await prisma.testimonial.deleteMany();
  await prisma.pricingPlan.deleteMany();

  const permissionRows = [];
  for (const item of PERMISSIONS) {
    permissionRows.push(await prisma.permission.create({ data: item }));
  }
  const byKey = new Map(permissionRows.map((row) => [row.key, row.id]));
  const excluded = new Set<string>(STAFF_EXCLUDED);
  const guestKeys = new Set<string>(USER_PERMISSIONS);

  const adminRole = await prisma.role.create({
    data: {
      name: "ADMIN",
      description: "Owner access: roles, account deletion, settings, and the whole book.",
    },
  });
  const staffRole = await prisma.role.create({
    data: {
      name: "STAFF",
      description: "Host access for the floor, kitchen, and menu. Cannot edit roles or delete accounts.",
    },
  });
  const userRole = await prisma.role.create({
    data: {
      name: "USER",
      description: "Guest access to request a table and place a pickup order.",
    },
  });

  await prisma.rolePermission.createMany({
    data: permissionRows.map((permission) => ({ roleId: adminRole.id, permissionId: permission.id })),
  });
  await prisma.rolePermission.createMany({
    data: permissionRows
      .filter((permission) => !excluded.has(permission.key))
      .map((permission) => ({ roleId: staffRole.id, permissionId: permission.id })),
  });
  await prisma.rolePermission.createMany({
    data: [...guestKeys].flatMap((key) => {
      const permissionId = byKey.get(key);
      return permissionId ? [{ roleId: userRole.id, permissionId }] : [];
    }),
  });

  const [adminHash, staffHash, userHash] = await Promise.all([
    bcrypt.hash("Admin12345!", 10),
    bcrypt.hash("Staff12345!", 10),
    bcrypt.hash("User12345!", 10),
  ]);

  const admin = await prisma.user.create({
    data: {
      name: "Nora Voss",
      email: "admin@restaurant.test",
      passwordHash: adminHash,
      phone: "(207) 555-0101",
      roleId: adminRole.id,
    },
  });
  const staff = await prisma.user.create({
    data: {
      name: "Chris Daley",
      email: "staff@restaurant.test",
      passwordHash: staffHash,
      phone: "(207) 555-0144",
      roleId: staffRole.id,
    },
  });
  const guest = await prisma.user.create({
    data: {
      name: "Mara Ellison",
      email: "user@restaurant.test",
      passwordHash: userHash,
      phone: "(207) 555-0177",
      roleId: userRole.id,
    },
  });

  const tableRows = [
    ["Bar 1", 2, "Bar"],
    ["Bar 2", 2, "Bar"],
    ["Window 2", 2, "Window"],
    ["Banquette", 2, "Dining"],
    ["Window 4", 4, "Window"],
    ["Corner 4", 4, "Dining"],
    ["Harbor 4", 4, "Dining"],
    ["Harbor 6", 6, "Dining"],
    ["Rye Room", 8, "Private"],
    ["Family", 10, "Private"],
  ] as const;
  const tables = new Map<string, { id: string; name: string; seats: number; zone: string }>();
  for (const [name, seats, zone] of tableRows) {
    const table = await prisma.table.create({ data: { name, seats, zone, active: true } });
    tables.set(name, table);
  }
  const table = (name: string) => {
    const found = tables.get(name);
    if (!found) throw new Error(`Missing table ${name}`);
    return found;
  };

  const menuRows: [string, string, string, number, boolean][] = [
    ["Oysters, half dozen", "Raw", "Damariscotta oysters with a rye mignonette.", 2800, true],
    ["Rye-cured salmon", "Raw", "Dill, rye crisps, and cultured cream.", 1900, true],
    ["Little gem", "Raw", "Brown butter vinaigrette and toasted seeds.", 1500, true],
    ["Cast-iron cod", "Hearth", "Brown butter, lemon, and rye crumbs.", 3600, true],
    ["Dry-aged burger", "Hearth", "Potato roll, cheddar, and pickle.", 2300, true],
    ["Half chicken", "Hearth", "Wood hearth, pan juices, and thyme.", 3100, true],
    ["Mushroom pappardelle", "Hearth", "Brown butter, thyme, and pecorino.", 2600, true],
    ["Duck-fat potatoes", "Sides", "Crushed, salted, and finished in the pan.", 1000, true],
    ["Charred broccolini", "Sides", "Chili and lemon.", 1100, true],
    ["Rye caramel custard", "Dessert", "A cool custard with warm rye caramel.", 1200, true],
    ["Olive oil cake", "Dessert", "Citrus, olive oil, and a pinch of salt.", 1100, true],
    ["Cold brew", "Bar", "Served over ice for the walk up the wharf.", 500, true],
    ["Ginger beer", "Bar", "House ginger beer, no alcohol.", 400, true],
    ["Rye old fashioned", "Bar", "Poured in the room. Not on the pickup list.", 1600, false],
  ];
  const menu = new Map<string, { id: string; priceCents: number }>();
  for (const [name, section, description, priceCents, available] of menuRows) {
    const item = await prisma.menuItem.create({ data: { name, section, description, priceCents, available } });
    menu.set(name, item);
  }
  const dish = (name: string) => {
    const found = menu.get(name);
    if (!found) throw new Error(`Missing dish ${name}`);
    return found;
  };

  const today = todayISO();
  const tomorrow = addDaysISO(today, 1);
  const yesterday = addDaysISO(today, -1);
  const maraSeat = at(today, "17:00", 90);
  const helen = at(today, "17:30", 90);
  const jonas = at(today, "18:00", 90);
  const family = at(today, "18:00", 120);
  const waitParty = at(today, "18:30", 90);
  const priya = at(today, "19:00", 90);
  const openRequest = at(tomorrow, "18:30", 90);
  const done = at(yesterday, "19:00", 90);
  const window4 = table("Window 4");
  const harbor4 = table("Harbor 4");
  const bar1 = table("Bar 1");
  const familyTable = table("Family");
  const ryeRoom = table("Rye Room");
  const window2 = table("Window 2");

  const maraReservation = await prisma.reservation.create({
    data: {
      code: "HR-SEAT02",
      guestName: "Mara Ellison",
      partySize: 2,
      ...maraSeat,
      tableId: window4.id,
      status: "seated",
      notes: seatNote(window4),
      userId: guest.id,
    },
  });
  await prisma.reservation.create({
    data: {
      code: "HR-HELEN4",
      guestName: "Helen Cho",
      partySize: 4,
      ...helen,
      tableId: harbor4.id,
      status: "seated",
      notes: `Phone reservation.\n${seatNote(harbor4)}`,
      userId: staff.id,
    },
  });
  await prisma.reservation.create({
    data: {
      code: "HR-JONAS2",
      guestName: "Jonas Reid",
      partySize: 2,
      ...jonas,
      tableId: bar1.id,
      status: "seated",
      notes: seatNote(bar1),
      userId: staff.id,
    },
  });
  await prisma.reservation.create({
    data: {
      code: "HR-FAMILY",
      guestName: "The Adelman party",
      partySize: 10,
      ...family,
      tableId: familyTable.id,
      status: "seated",
      notes: seatNote(familyTable),
      userId: staff.id,
    },
  });
  const waiting = await prisma.reservation.create({
    data: {
      code: "HR-WAIT10",
      guestName: "Mara Ellison",
      partySize: 10,
      ...waitParty,
      status: "requested",
      notes: `Birthday dinner for ten.\n[host] ${WAIT_NOTE}`,
      userId: guest.id,
    },
  });
  await prisma.reservation.create({
    data: {
      code: "HR-PRIYA8",
      guestName: "Priya Nandakumar",
      partySize: 8,
      ...priya,
      tableId: ryeRoom.id,
      status: "requested",
      notes: suggestNote(ryeRoom),
      userId: staff.id,
    },
  });
  const queued = await prisma.reservation.create({
    data: {
      code: "HR-OPEN02",
      guestName: "Mara Ellison",
      partySize: 2,
      ...openRequest,
      status: "requested",
      notes: "Window if one is open.",
      userId: guest.id,
    },
  });
  await prisma.reservation.create({
    data: {
      code: "HR-DONE19",
      guestName: "Mara Ellison",
      partySize: 2,
      ...done,
      tableId: window2.id,
      status: "completed",
      notes: seatNote(window2),
      userId: guest.id,
    },
  });

  const cod = dish("Cast-iron cod");
  const potatoes = dish("Duck-fat potatoes");
  const custard = dish("Rye caramel custard");
  const coffee = dish("Cold brew");
  const burger = dish("Dry-aged burger");
  const oysters = dish("Oysters, half dozen");
  const pasta = dish("Mushroom pappardelle");

  await prisma.order.create({
    data: {
      code: "PU-COD01",
      guestName: "Mara Ellison",
      type: "pickup",
      status: "preparing",
      notes: "Lemon on the side.",
      totalCents: cod.priceCents + potatoes.priceCents,
      userId: guest.id,
      lines: {
        create: [
          { menuItemId: cod.id, qty: 1, unitCents: cod.priceCents },
          { menuItemId: potatoes.id, qty: 1, unitCents: potatoes.priceCents },
        ],
      },
    },
  });
  const readyAt = at(today, "16:30", 15).start;
  await prisma.order.create({
    data: {
      code: "PU-RYE02",
      guestName: "Mara Ellison",
      type: "pickup",
      status: "ready",
      readyAt,
      notes: "",
      totalCents: custard.priceCents + coffee.priceCents,
      userId: guest.id,
      lines: {
        create: [
          { menuItemId: custard.id, qty: 1, unitCents: custard.priceCents },
          { menuItemId: coffee.id, qty: 1, unitCents: coffee.priceCents },
        ],
      },
    },
  });
  await prisma.order.create({
    data: {
      code: "PU-NEW01",
      guestName: "Jonas Reid",
      type: "pickup",
      status: "new",
      notes: "Counter order. No onion.",
      totalCents: burger.priceCents,
      userId: staff.id,
      lines: { create: [{ menuItemId: burger.id, qty: 1, unitCents: burger.priceCents }] },
    },
  });
  await prisma.order.create({
    data: {
      code: "PU-OLD01",
      guestName: "Mara Ellison",
      type: "pickup",
      status: "collected",
      readyAt: at(yesterday, "17:45", 15).start,
      totalCents: oysters.priceCents,
      userId: guest.id,
      lines: { create: [{ menuItemId: oysters.id, qty: 1, unitCents: oysters.priceCents }] },
    },
  });
  await prisma.order.create({
    data: {
      code: "PU-CAN01",
      guestName: "Mara Ellison",
      type: "pickup",
      status: "cancelled",
      notes: "Cancelled before the pan went on.",
      totalCents: pasta.priceCents,
      userId: guest.id,
      lines: { create: [{ menuItemId: pasta.id, qty: 1, unitCents: pasta.priceCents }] },
    },
  });

  await prisma.job.create({
    data: {
      type: "RESERVATION_ASSIGN",
      payload: JSON.stringify({ reservationId: maraReservation.id }),
      status: "completed",
      attempts: 1,
      result: `Seated ${maraReservation.code} at ${window4.name}.`,
      reservationId: maraReservation.id,
      createdById: admin.id,
    },
  });
  await prisma.job.create({
    data: {
      type: "RESERVATION_ASSIGN",
      payload: JSON.stringify({ reservationId: queued.id }),
      status: "pending",
      runAt: new Date(),
      reservationId: queued.id,
      createdById: staff.id,
    },
  });

  await prisma.notification.createMany({
    data: [
      {
        userId: guest.id,
        title: "HR-SEAT02 is seated",
        body: "Party of 2 is seated at Window 4.",
        href: `/reservations/${maraReservation.id}`,
      },
      {
        userId: guest.id,
        title: "HR-WAIT10 is waiting on a table",
        body: WAIT_NOTE,
        href: `/reservations/${waiting.id}`,
      },
      {
        userId: guest.id,
        title: "PU-RYE02 is ready",
        body: "Pickup order for Mara Ellison is ready at the wharf-side door.",
        href: "/orders",
        read: false,
      },
    ],
  });

  await prisma.auditLog.createMany({
    data: [
      {
        actorId: admin.id,
        action: "settings.update",
        entity: "Setting",
        detail: "Seeded Harbor & Rye service hours. Auto-seat true.",
      },
      {
        actorId: staff.id,
        action: "reservation.create",
        entity: "Reservation",
        entityId: waiting.id,
        detail: "HR-WAIT10 stays requested because the Family table is already held.",
      },
      {
        actorId: guest.id,
        action: "order.create",
        entity: "Order",
        detail: "Placed pickup PU-COD01. Total 4600 cents.",
      },
    ],
  });

  await prisma.contactMessage.create({
    data: {
      name: "Ellen Brooks",
      email: "ellen.brooks@example.test",
      subject: "Rye Room on a Thursday",
      message:
        "We are eight people from Cape Elizabeth and would like the Rye Room on a Thursday in January. Please tell me if the buyout is required or if the room can be booked as a normal reservation.",
    },
  });

  const publishedAt = new Date();
  await prisma.blogPost.create({
    data: {
      slug: "setting-the-harbor-room",
      title: "Setting the harbor room for Friday",
      excerpt: "How the book is built before the first seating: smallest table that fits, and a wait note when the Family table is already out.",
      content: roomPost,
      published: true,
      authorName: "Chris Daley",
      publishedAt,
    },
  });
  await prisma.blogPost.create({
    data: {
      slug: "rye-brown-butter-and-winter-cod",
      title: "Rye, brown butter, and the winter cod",
      excerpt: "The hearth cod, why the old fashioned stays in the room, and how a pickup total is stored in cents.",
      content: codPost,
      published: true,
      authorName: "Elena Voss",
      publishedAt,
    },
  });

  await prisma.testimonial.createMany({
    data: [
      {
        name: "Diane Alvarez",
        role: "West End",
        quote: "We asked for four at 7 and the book put us at Corner 4. The table on the card matched the table in the room.",
        sortOrder: 1,
      },
      {
        name: "Samir Haddad",
        role: "Munjoy Hill",
        quote: "The counter had the cod under my name, and the total on the bag matched the menu prices I had just read.",
        sortOrder: 2,
      },
      {
        name: "Ellen Brooks",
        role: "Cape Elizabeth",
        quote: "The Rye Room held our eight without anyone trying to move us to the bar.",
        sortOrder: 3,
      },
    ],
  });

  await prisma.pricingPlan.createMany({
    data: [
      {
        name: "Weeknight supper",
        price: "$78",
        period: "per guest",
        description: "Three courses from the hearth on Sunday through Thursday, seated in the main room.",
        features: "Choice of raw or salad\nHearth main\nCustard or olive oil cake\nDoes not include wine",
        sortOrder: 1,
      },
      {
        name: "Harbor tasting",
        price: "$118",
        period: "per guest",
        description: "Elena's longer menu, plated for the whole table and booked as one reservation.",
        features: "Five courses\nShared sides for the table\nCoffee after\nBooked against a real table",
        highlighted: true,
        sortOrder: 2,
      },
      {
        name: "Rye Room",
        price: "$2,400",
        period: "for the evening",
        description: "The private eight-top, held for one party from first seating until close.",
        features: "Room for up to 8\nMenu chosen with the kitchen\nJune can pour in the room\nNot a pickup order",
        sortOrder: 3,
      },
    ],
  });

  await prisma.mediaAsset.createMany({
    data: [
      { name: "Harbor room", path: "/media/harbor-room.svg", mime: "image/svg+xml", note: "Windows over the working harbor." },
      { name: "Rye bar", path: "/media/rye-bar.svg", mime: "image/svg+xml", note: "Glasses that stay in the room." },
      { name: "Hearth", path: "/media/hearth.svg", mime: "image/svg+xml", note: "The pan the cod comes from." },
    ],
  });

  const settings: [string, string][] = [
    ["restaurantName", "Harbor & Rye"],
    ["supportEmail", "host@harborandrye.test"],
    ["phone", "(207) 555-0194"],
    ["address", "18 Commercial Wharf"],
    ["cityLine", "Portland, Maine 04101"],
    ["openTime", "17:00"],
    ["closeTime", "22:30"],
    ["lastSeating", "21:00"],
    ["holdMinutes", "90"],
    ["timezone", "America/New_York"],
    ["autoSeatEnabled", "true"],
    ["bookingLock", "1"],
  ];
  await prisma.setting.createMany({ data: settings.map(([key, value]) => ({ key, value })) });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error: unknown) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
