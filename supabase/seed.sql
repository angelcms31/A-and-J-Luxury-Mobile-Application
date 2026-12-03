-- Local development seed (runs on `supabase db reset`). Not applied to the hosted project.
-- Placeholder FAQ answers for the Ava assistant. TODO(client): replace with A&J's approved wording.

insert into public.faq_entries (slug, question, answer, keywords, published, sort_order) values
  ('buy', 'How do I buy?',
   'Browse the shop, open an item and add it to your bag, then check out. Guests can browse; log in to buy.',
   array['buy', 'order', 'purchase', 'checkout'], true, 10),
  ('consign', 'How does consignment work?',
   'Send the item''s details and photos in the app. Drop it off or ship it to the showroom. We authenticate and list it, and you are paid after it sells.',
   array['consign', 'sell my', 'commission'], true, 20),
  ('layaway', 'Do you offer layaway?',
   'Yes. Request a layaway plan from an item''s page. Our team confirms the plan and the payment schedule.',
   array['layaway', 'installment', 'instalment', 'pay later'], true, 30),
  ('viewing', 'Can I see an item in person?',
   'Yes. Book a viewing in the app and choose a date and time. We confirm the appointment by notification.',
   array['viewing', 'visit', 'showroom', 'see in person'], true, 40),
  ('authenticity', 'Are your items authentic?',
   'Every item is checked by our team before it is listed.',
   array['authentic', 'fake', 'real', 'legit'], true, 50);
