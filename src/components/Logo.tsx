import logoSvg from '../../assets/logo.svg';

type LogoProps = {
  width?: number;
  height?: number;
  className?: string;
};

export function Logo({ width = 64, height = 48, className }: LogoProps) {
  return (
    <img
      src={logoSvg}
      alt="Raunaq"
      width={width}
      height={height}
      className={className}
      style={{ display: 'block' }}
    />
  );
}
