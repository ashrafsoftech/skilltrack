/* Not found page for any address that does not match a SkillTrack route. */

import { SearchX } from 'lucide-react';
import { ButtonLink } from '../components/ButtonLink.jsx';
import { PlaceholderPage } from '../components/PlaceholderPage.jsx';

export function NotFoundPage() {
  return (
    <PlaceholderPage
      icon={SearchX}
      title="Page Not Found"
      subtitle="The page you are looking for does not exist."
      cardTitle="Not found"
      description="The address may be mistyped, or the page may have moved. Use the button below to return to the dashboard."
      action={<ButtonLink to="/">Back to Dashboard</ButtonLink>}
    />
  );
}
