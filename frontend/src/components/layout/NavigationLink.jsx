import { labels } from '../../navigation';

export default function NavigationLink({ section, navigate, children, ...props }) {
  return (
    <a
      href={`#${section}`}
      {...props}
      onClick={event => {
        event.preventDefault();
        navigate(section);
      }}
    >
      {children || labels[section]}
    </a>
  );
}
