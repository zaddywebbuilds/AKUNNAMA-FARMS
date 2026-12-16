import { contact, location } from "@/config/site";

/**
 * Answers are written to be accurate about what is known today.
 * Where the farm has not yet confirmed a policy (prices, payment, visits,
 * delivery coverage), the answer tells the visitor to ask rather than
 * inventing a commitment on the farm's behalf.
 */
export const generalFaqs: { q: string; a: string }[] = [
  {
    q: "What livestock does Akunnama Farms sell?",
    a: "Cattle, goats and pigs. We also sell rams alongside our goats, and supply meat and bulk orders for events and businesses.",
  },
  {
    q: "Where is Akunnama Farms located?",
    a: `Our farm is in ${location.full}. Message us for directions before you travel.`,
  },
  {
    q: "How do I find out current prices?",
    a: `Prices change with the size of the animal and with the season, so we give you a price for the specific animal you want rather than publishing a list that goes out of date. Send us a message on WhatsApp at ${contact.whatsapp.display} and tell us what you need.`,
  },
  {
    q: "Can I buy just one animal?",
    a: "Yes. We sell single animals to individuals and families, as well as larger quantities to businesses, traders and event organisers.",
  },
  {
    q: "Can I order livestock in bulk?",
    a: "Yes. Bulk supply for events and businesses is one of our main services. Use the quotation form on our bulk supply page and tell us the quantity, size and date you need.",
  },
  {
    q: "Can I inspect the animals before I buy?",
    a: "We will send you photographs and video of the actual animal being offered to you. If you would like to come and see the animals in person, ask us when you message and we will tell you what can be arranged.",
  },
  {
    q: "Do you deliver?",
    a: "We offer home delivery of meat portions, and we arrange transport for live animals. What that costs and how far we can reach depends on where you are, so tell us your location when you message and we will confirm before you commit to anything.",
  },
  {
    q: "How do I reserve an animal for a future date?",
    a: "Tell us the date and what you need as early as you can. We will tell you what we can hold for you and what we need from you to hold it. Nothing is reserved until we have confirmed it with you directly.",
  },
  {
    q: "What payment methods do you accept?",
    a: "Payment is agreed directly with the farm when you confirm your order. Ask us when we quote you, and never send money to anyone who contacts you claiming to be us from a different number.",
  },
  {
    q: "What happens after I send an enquiry?",
    a: "We reply on WhatsApp or by phone, ask what you need if anything is unclear, and send you what we have available with a price. Your order is only confirmed once you and the farm have agreed it together.",
  },
];

export const bulkFaqs: { q: string; a: string }[] = [
  {
    q: "How far in advance should I order for an event?",
    a: "The earlier the better, especially around festive periods and ceremony season. Send us your date as soon as it is fixed and we will plan backwards from it with you.",
  },
  {
    q: "Can you supply a restaurant or butchery regularly?",
    a: "Tell us the quantity you need and how often you need it, and we will discuss what we can commit to. Regular supply is agreed case by case.",
  },
  {
    q: "Will you quote me a price for a large order?",
    a: "Yes. Send us the livestock type, quantity, size and date through the form on this page and we will come back to you with a quotation.",
  },
  {
    q: "Do you supply meat rather than live animals?",
    a: "Yes. We supply fresh meat and deliver meat portions. Say which you need when you send your enquiry so we quote the right thing.",
  },
];
