import { getUseCases } from "@/lib/use-cases";

export function UseCaseSection({ slug }: { slug: string }) {
  return (
    <section id="use-cases">
      <h2>使用场景</h2>
      <ul className="grid list-disc gap-1.5 pl-5 text-[13px] leading-5 text-muted-foreground">
        {getUseCases(slug).map(scenario => <li key={scenario}>{scenario}</li>)}
      </ul>
    </section>
  );
}
