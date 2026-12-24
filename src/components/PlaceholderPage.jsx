/* Standard Phase 0 placeholder page: page header plus one honest placeholder card. */

import { PageHeader } from './PageHeader.jsx';
import { PlaceholderCard } from './PlaceholderCard.jsx';

export function PlaceholderPage({ icon, title, subtitle, cardTitle, description, action = null }) {
  return (
    <>
      <PageHeader title={title} subtitle={subtitle} />
      <PlaceholderCard icon={icon} title={cardTitle} description={description} action={action} />
    </>
  );
}
