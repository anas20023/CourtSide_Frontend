import Image from 'next/image';

export function Brand({ className = '' }: { className?: string }) {
    return (
        <Image
            className={className}
            src="/navbar-logo.png"
            alt="CourtSide"
            width={182}
            height={61}
            priority
        />
    );
}
