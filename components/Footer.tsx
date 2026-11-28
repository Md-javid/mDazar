import { nav, profile } from "@/lib/data/profile";

export function Footer() {
  return (
    <footer className="border-t hairline pb-32 pt-16 sm:pb-12">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col justify-between gap-10 lg:flex-row lg:items-end">
          <div>
            <p className="font-serif text-4xl font-light text-ivory sm:text-5xl">
              Mohamed <span className="text-gold italic">Azarudeen</span>
            </p>
            <p className="mt-3 text-sm text-mist">{profile.positioning} · {profile.locationShort}</p>
          </div>
          <nav aria-label="Footer">
            <ul className="flex flex-wrap gap-x-6 gap-y-2">
              {nav.map((n) => (
                <li key={n.href}>
                  <a href={n.href} className="link-underline text-[13px] text-mist hover:text-ivory">{n.label}</a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="mt-12 flex flex-col justify-between gap-4 border-t hairline pt-6 text-[12px] text-mist sm:flex-row">
          <p>© {new Date().getFullYear()} {profile.name}. All rights reserved.</p>
          <div className="flex gap-6">
            <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="link-underline hover:text-ivory">LinkedIn</a>
            <a href={`mailto:${profile.email}`} className="link-underline hover:text-ivory">Email</a>
            <a href={profile.cv} download className="link-underline hover:text-ivory">CV</a>
            <a href="#top" className="link-underline hover:text-ivory">Back to top ↑</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
