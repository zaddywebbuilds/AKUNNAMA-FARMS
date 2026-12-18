import { contact, deliveryAreas, location, payment } from "@/config/site";

const areas = deliveryAreas.map((a) => a.name).join(", ");

/** Answers confirmed by the owner. Nothing here is invented. */
export const generalFaqs: { q: string; a: string }[] = [
  {
    q: "Where is Akunnama Farms located?",
    a: `Our farm is in ${location.full}, near ${location.landmark}. Message us for directions before you travel.`,
  },
  {
    q: "What livestock do you sell?",
    a: "Cattle, goats and pigs. Rams and sheep are available to preorder. We also supply fresh meat as well as live animals.",
  },
  {
    q: "What type of cattle and goats do you sell?",
    a: "Our cattle are Fulani White. Our goats are Hausa goats, known locally as Dankasa. We have not published pig breeds, because we would rather confirm that with you directly.",
  },
  {
    q: "Do you sell young and mature animals?",
    a: "Yes, both. Tell us the size you are looking for and we will tell you what we have.",
  },
  {
    q: "Can I buy just one animal?",
    a: "Yes. We sell single animals to individuals and families, as well as larger quantities to businesses, traders and event organisers.",
  },
  {
    q: "How much does a cow, goat or pig cost?",
    a: `Pricing is based on the size of the animal, so we quote per animal rather than publishing a list that goes out of date. Send us a message on WhatsApp at ${contact.whatsapp.display} and tell us what you need, including your budget if you have one in mind.`,
  },
  {
    q: "How do I actually buy from you?",
    a: "Tell us what you need, we send pictures or video of the animals available, you choose the one you want, we agree the price and payment, and then you collect it or we arrange delivery.",
  },
  {
    q: "Can I visit the farm before purchasing?",
    a: "Yes. Customers are welcome to come and inspect the livestock. Contact us first so we can confirm what is available and arrange a suitable time.",
  },
  {
    q: "Can I reserve an animal in advance?",
    a: "Yes. We hold animals against an agreed deposit, confirmed with you directly. Sending an enquiry does not by itself reserve anything.",
  },
  {
    q: "Do you deliver?",
    a: `Yes. We arrange delivery to ${areas}. Tell us your destination and we will confirm what is possible.`,
  },
  {
    q: "Is delivery free?",
    a: "No. Delivery is charged separately and depends on where you are. We confirm the cost with you before you commit to anything.",
  },
  {
    q: "How do I pay for livestock?",
    a: `${payment.method}. ${payment.note}`,
  },
  {
    q: "When can I contact Akunnama Farms?",
    a: "We take enquiries 24 hours a day, Monday to Sunday. Farm visits are arranged in advance.",
  },
  {
    q: "Do you accept bulk orders?",
    a: "Yes. We supply bulk livestock orders for businesses, ceremonies and celebrations. Send us the type, quantity, size and date for a quotation.",
  },
  {
    q: "Can I buy an animal now and collect it later?",
    a: "Yes. Buy it today and leave it with us. We feed and keep it free of charge for up to twelve months, mark it as yours and send you a photograph of it, and replace it at our own cost if it falls sick or dies while it is with us. Collect it, or have it delivered, whenever you are ready.",
  },
];

export const bulkFaqs: { q: string; a: string }[] = [
  {
    q: "How far in advance should I order for an event?",
    a: "As soon as your date is fixed, especially around festive periods and ceremony season when demand across the region is high. Early orders also give us the best chance of getting you a good price.",
  },
  {
    q: "Can you supply a restaurant, hotel or butchery regularly?",
    a: "Tell us the quantity you need and how often, and we will discuss what we can commit to. Regular supply is agreed case by case.",
  },
  {
    q: "Will you quote me for a large order?",
    a: "Yes. Send us the livestock type, quantity, size and date through the form on this page and we will come back to you with pricing.",
  },
  {
    q: "Do you supply meat rather than live animals?",
    a: "Yes. We sell both live animals and fresh meat. Say which you need when you enquire so we quote the right thing.",
  },
  {
    q: "Can I reserve a bulk order with a deposit?",
    a: "Yes. Large orders for a fixed date are normally held against an agreed deposit. We confirm the arrangement with you directly.",
  },
];

export const deliveryFaqs: { q: string; a: string }[] = [
  {
    q: "Which areas do you deliver to?",
    a: `${areas}.`,
  },
  {
    q: "How much does delivery cost?",
    a: "It depends on your destination, the animals and the quantity, so we calculate it per order and tell you before you commit.",
  },
  {
    q: "Can you deliver outside those areas?",
    a: "Ask us. Those are the destinations we have arranged before. Anywhere else we would need to look at it with you rather than promise it here.",
  },
  {
    q: "How long does delivery take?",
    a: "We agree timing with you when we confirm the order. We do not promise same-day delivery, because livestock transport depends on the route and the animals.",
  },
];
