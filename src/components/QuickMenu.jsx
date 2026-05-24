import { FaFileAlt, FaPhoneAlt } from 'react-icons/fa';
import { FaRegPaperPlane } from 'react-icons/fa6';
import { LuMessageCircleQuestion } from 'react-icons/lu';

const menuItems = [
  {
    id: 'main',
    label: '가입 신청',
    icon: <FaFileAlt />
  },
  {
    id: 'introduction',
    label: '카톡 문의',
    icon: <FaPhoneAlt />,
    link: 'https://open.kakao.com/o/sw34o7vi'
  },
  {
    id: 'activities',
    label: 'Q&A',
    icon: <LuMessageCircleQuestion />
  },
  {
    id: 'study',
    label: '공모전/해커톤 모집',
    icon: <FaRegPaperPlane />
  }
];

export default function QuickMenu() {
  return (
    <div className="quick-menu">
      {menuItems.map((item) => {
        const content = (
          <>
            {item.icon}
            <span className="quick-tooltip">{item.label}</span>
          </>
        );

        if (item.link) {
          return (
            <a
              key={item.id}
              href={item.link}
              target="_blank"
              rel="noopener noreferrer"
              className="quick-item"
              aria-label={item.label}
              style={{ textDecoration: 'none', cursor: 'pointer' }}
            >
              {content}
            </a>
          );
        }

        return (
          <div
            key={item.id}
            className="quick-item"
            aria-label={item.label}
          >
            {content}
          </div>
        );
      })}
    </div>
  );
}

