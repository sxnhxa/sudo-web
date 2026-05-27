import { FaFileAlt, FaPhoneAlt, FaPencilAlt } from 'react-icons/fa';
import { FaRegPaperPlane } from 'react-icons/fa6';
import { LuMessageCircleQuestion } from 'react-icons/lu';

const menuItems = [
  {
    id: 'main',
    label: '가입 신청',
    icon: <FaFileAlt />,
    page: 'main'
  },
  {
    id: 'kakao',
    label: '카톡 문의',
    icon: <FaPhoneAlt />,
    link: 'https://open.kakao.com/o/sw34o7vi'
  },
  {
    id: 'qna',
    label: 'Q&A',
    icon: <LuMessageCircleQuestion />,
    page: 'qna'
  },
  {
    id: 'recruitment',
    label: '공모전/해커톤 모집',
    icon: <FaRegPaperPlane />,
    page: 'recruitment'
  },
  {
    id: 'study',
    label: '스터디',
    icon: <FaPencilAlt />,
    page: 'study'
  }
];

export default function QuickMenu({ setCurrentPage }) {
  const handleItemClick = (e, item) => {
    if (item.link) return;
    e.preventDefault();

    if (setCurrentPage && item.page) {
      setCurrentPage(item.page);
    }
  };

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
          <button
            key={item.id}
            onClick={(e) => handleItemClick(e, item)}
            className="quick-item"
            aria-label={item.label}
          >
            {content}
          </button>
        );
      })}
    </div>
  );
}
