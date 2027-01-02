import type { IconType } from 'react-icons';
import { FaBriefcase, FaCubes, FaEnvelope, FaHouse, FaLayerGroup, FaUser } from 'react-icons/fa6';

import { personalInfo } from '../data/portfolio';

export const RESUME_FILE = '/Nikunj-Prajapati-Resume.pdf';

const callRequest = 'Hi Nikunj,\n\nI would like to book a call about:\n\nTimes that suit me, with my time zone:\n';
/** Where "Book a Call" goes. Replace it with a Calendly or Cal.com address to let visitors pick a time themselves. */
export const BOOKING_LINK = `mailto:${personalInfo.email}?subject=${encodeURIComponent('Book a call')}&body=${encodeURIComponent(callRequest)}`;

export interface NavItem {
    id: string;
    label: string;
    icon: IconType;
}

export const navItems: NavItem[] = [
    { id: 'home', label: 'Home', icon: FaHouse },
    { id: 'about', label: 'About', icon: FaUser },
    { id: 'skills', label: 'Skills', icon: FaLayerGroup },
    { id: 'experience', label: 'Experience', icon: FaBriefcase },
    { id: 'projects', label: 'Projects', icon: FaCubes },
    { id: 'contact', label: 'Contact', icon: FaEnvelope },
];

export const sectionIds = navItems.map((item) => item.id);
