import { ErrorState } from "@/components/error-state";

export default function NotFound() {
  return (
    <ErrorState
      title="That page is not on the wharf"
      body="The address does not match a public page, a reservation, or a desk screen."
    />
  );
}
