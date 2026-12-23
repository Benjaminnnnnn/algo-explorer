const PATHS = {
  back: 'M12.5 4.5L7 10l5.500 5.500',
  forward: 'M7.500 4.500L13 10l-5.500 5.500',
  shuffle:
    'M3 5.500h2.500c3 0 6 9 9 9H17M3 14.500h2.500c1.200 0 2.300-1.300 3.400-3M11 8.300c1.100-1.600 2.200-2.800 3.500-2.800H17M14.500 3L17 5.500 14.500 8M14.500 12l2.500 2.500-2.500 2.500',
  edit: 'M12.500 4.500l3 3L7 16H4v-3z',
  out: 'M7 4.500h8.500V13M15 5L5 15',
  send: 'M10 16V4.500M5 9l5-5 5 5',
};
const SOLID = { play: 'M6 3.600v12.800L16.500 10z', pause: 'M5 4h3.500v12H5zM11.500 4H15v12h-3.500z' };

export const Icon = ({
  name,
  size = 20,
}: {
  name: keyof typeof PATHS | keyof typeof SOLID;
  size?: number;
}) =>
  name in SOLID ? (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
      <path d={SOLID[name as keyof typeof SOLID]} />
    </svg>
  ) : (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={PATHS[name as keyof typeof PATHS]} />
    </svg>
  );
