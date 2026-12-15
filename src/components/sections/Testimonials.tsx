import Section from "@/components/common/Section";
import Grid from "@/components/common/Grid";
import MotionReveal from "@/components/motion/MotionReveal";
import TestimonialCard from "@/components/cards/TestimonialCard";
import { testimonials } from "@/data/testimonials";
import { listPublishedReviews, toTestimonial } from "@/lib/server/reviews";
import { cmsHeading, type CmsSection } from "@/lib/cms";

export default async function Testimonials({ cms }: { cms?: CmsSection } = {}) {
  const real = (await listPublishedReviews(8)).map(toTestimonial);
  // Fall back to the seeded testimonials until real reviews come in.
  const items = real.length >= 3 ? real.slice(0, 4) : testimonials;

  return (
    <Section
      id="reviews"
      bg="gray"
      eyebrow="Customer Experience"
      title="Loved by Travellers Everywhere"
      subtitle="Real stories from people who booked their journeys with us."
      {...cmsHeading(cms)}
    >
      {/* Reviews are dealt onto the table like postcards. */}
      <MotionReveal variant="fan" stagger={0.14} duration={1.2}>
        <Grid cols={{ base: 1, sm: 2, lg: 4 }}>
          {items.map((testimonial) => (
            <div key={testimonial.id} data-reveal className="h-full">
              <TestimonialCard testimonial={testimonial} />
            </div>
          ))}
        </Grid>
      </MotionReveal>
    </Section>
  );
}
