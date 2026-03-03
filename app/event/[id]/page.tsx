import EventDetailsClient from "../../../components/EventDetailsClient";

export default async function EventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <EventDetailsClient eventId={id} />;
}