export const email = "gantengammar667@gmail.com";

export function CvLink({ className }: { className?: string }) {
  return <a className={className} href="/ammar-zayyad-cv.pdf" download>Download CV <span aria-hidden="true">↓</span></a>;
}
