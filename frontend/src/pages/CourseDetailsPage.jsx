import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronDownIcon } from '../components/icons/Icons';
import { PlayCircle, Check, Users, BarChart, ArrowLeft, Video, Award, Clock, Star } from 'lucide-react';
import { courseService } from '../services/courseService';
import reviewService from '../services/reviewService';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import api from '../lib/axios';

export default function CourseDetailsPage({ onOpenEnrol, initialModuleId = null }) {
  const { id: courseId } = useParams();
  const navigate = useNavigate();
  const [expandedModule, setExpandedModule] = useState(initialModuleId);
  const [course, setCourse] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const { user, openLogin } = useAuth();
  const { addToCart, cartItems } = useCart();
  
  const inCart = cartItems.some(item => item.id === courseId && item.type === 'course');

  useEffect(() => {
    const fetchEnrollmentStatus = async () => {
      if (user) {
        try {
          const res = await api.get('/student/courses');
          const enrolledCourses = res.data.data;
          const currentEnrollment = enrolledCourses.find(e => e.course && e.course._id === courseId);
          if (currentEnrollment) {
            setIsEnrolled(true);
            setIsCompleted(currentEnrollment.status === 'COMPLETED' || currentEnrollment.completionPercentage >= 100);
          }
        } catch (err) {
          console.error("Failed to check enrollment:", err);
        }
      }
    };
    fetchEnrollmentStatus();
  }, [user, courseId]);

  const handleLessonClick = async (lessonId) => {
    if (!user) {
      openLogin();
      return;
    }
    
    if (isEnrolled) {
      navigate(`/course-premium/${courseId}?lessonId=${lessonId}`);
    } else {
      onOpenEnrol(course.title, course.price, courseId);
    }
  };

  useEffect(() => {
    const fetchCourseAndReviews = async () => {
      try {
        setLoading(true);
        if (!courseId) return;
        const res = await courseService.getPublicCourseDetails(courseId);
        setCourse(res.data);
        setCourse(res.data);

        const reviewRes = await reviewService.getCourseReviews(courseId);
        setReviews(reviewRes.data || []);
      } catch (error) {
        console.error("Failed to load course details or reviews:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchCourseAndReviews();
  }, [courseId, initialModuleId]);

  const toggleAccordion = (id) => {
    setExpandedModule(expandedModule === id ? null : id);
  };

  if (loading) {
    return (
      <div className="py-32 bg-white min-h-screen flex justify-center items-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-crmisa-navy"></div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="py-32 bg-white min-h-screen flex flex-col items-center justify-center text-center px-4">
        <h2 className="text-2xl font-semibold text-crmisa-navy mb-2">Course Not Found</h2>
        <p className="text-slate-500 mb-6">The course you are looking for does not exist or has been removed.</p>
        <button onClick={() => navigate('/courses')} className="px-6 py-2 bg-crmisa-navy text-white rounded-md font-medium">
          Browse Courses
        </button>
      </div>
    );
  }

  // Modules and lessons have been removed from the architecture

  return (
    <div className="bg-white min-h-screen font-sans pt-24 pb-24 text-crmisa-accentNavy">
      
      {/* Hero Banner Section (16:9) */}
      <div className="relative w-full aspect-[21/9] sm:aspect-[16/7] md:aspect-[16/5] lg:aspect-[16/4] bg-crmisa-navy border-b border-slate-200">
        {(course.bannerUrl || course.defaultBannerUrl) ? (
          <img 
            src={course.bannerUrl || course.defaultBannerUrl} 
            alt={course.title} 
            className="w-full h-full object-cover opacity-70"
          />
        ) : (course.thumbnailUrl || course.defaultThumbnailUrl) ? (
           <img 
            src={course.thumbnailUrl || course.defaultThumbnailUrl} 
            alt={course.title} 
            className="w-full h-full object-cover opacity-70"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Video className="w-16 h-16 text-slate-700" />
          </div>
        )}
        
        {/* Dark Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-crmisa-navy via-slate-900/60 to-transparent"></div>

        {/* Content Over Banner */}
        <div className="absolute inset-0 flex items-end">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pb-10 lg:pb-16">
            <button 
              onClick={() => navigate('/courses')}
              className="flex items-center text-slate-300 hover:text-white transition-colors text-sm font-medium mb-6 group"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Courses
            </button>

            <div className="flex flex-col max-w-4xl">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mb-3">
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-tight drop-shadow-md">
                  {course.title}
                </h1>
                <div className="flex items-center gap-3 mt-1 sm:mt-0">
                  <span className="text-white font-semibold text-sm uppercase tracking-wide bg-blue-600/90 backdrop-blur-sm border border-white/20 px-2.5 py-1 rounded-md">
                    {course.category}
                  </span>
                  {course.category === 'Full Certification' && (
                    <span className="flex items-center text-white font-semibold text-sm uppercase tracking-wide bg-amber-600/90 backdrop-blur-sm border border-white/20 px-2.5 py-1 rounded-md">
                      <Award className="w-4 h-4 mr-1" /> Flagship
                    </span>
                  )}
                </div>
              </div>
              
              {course.subtitle && (
                <p className="text-lg text-slate-300 leading-relaxed mb-6 drop-shadow-sm max-w-3xl">
                  {course.subtitle}
                </p>
              )}

              {/* Meta Info */}
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-medium text-slate-300">
                <div className="flex items-center gap-1.5 bg-white/10 backdrop-blur-md px-3 py-1.5 rounded-md border border-white/10">
                  <Star className="w-4 h-4 text-amber-400 fill-current" />
                  <span className="font-bold text-white">{course.averageRating ? course.averageRating.toFixed(1) : '0.0'}</span>
                  <span>({course.reviewCount || 0} reviews)</span>
                </div>
                <div className="flex items-center gap-1.5 bg-white/10 backdrop-blur-md px-3 py-1.5 rounded-md border border-white/10">
                  <Users className="w-4 h-4 text-slate-300" />
                  <span className="text-white">{course.totalEnrollments || 0} Students</span>
                </div>
                <div className="flex items-center gap-1.5 bg-white/10 backdrop-blur-md px-3 py-1.5 rounded-md border border-white/10">
                  <BarChart className="w-4 h-4 text-slate-300" />
                  <span className="capitalize text-white">{course.level || 'All Levels'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area - Completely Flat */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          
          {/* Left Column (Course Details) */}
          <div className="lg:col-span-8 space-y-16">
            
            {/* About This Course */}
            <section>
              <h2 className="text-2xl font-bold text-crmisa-navy mb-4">About This Course</h2>
              <div className="text-slate-600 leading-relaxed text-base sm:text-lg">
                <p>{course.description}</p>
              </div>
            </section>

            {/* What you'll learn */}
            {course.whatYouWillLearn && course.whatYouWillLearn.length > 0 && (
              <section>
                <h2 className="text-2xl font-bold text-crmisa-navy mb-6">What you'll learn</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-8">
                  {course.whatYouWillLearn.map((item, idx) => (
                    <div key={idx} className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-crmisa-navy shrink-0 mt-0.5" />
                      <span className="text-slate-700">{item}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Course Curriculum & Modules Breakdown */}
            {course.modules && course.modules.length > 0 && (
              <section>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
                  <div>
                    <h2 className="text-2xl font-bold text-crmisa-navy">Course Curriculum</h2>
                    <p className="text-sm text-slate-500 mt-1">
                      {course.modules.length} Practical Modules • South African Statutory &amp; Operational Standards
                    </p>
                  </div>
                  <span className="text-xs font-bold text-blue-700 bg-blue-50 px-3 py-1.5 rounded-full border border-blue-100 self-start sm:self-auto">
                    Full Practical Syllabus
                  </span>
                </div>

                <div className="space-y-3">
                  {course.modules.map((mod, idx) => {
                    const isExpanded = expandedModule === mod.moduleNumber;
                    return (
                      <div 
                        key={idx} 
                        className="border border-slate-200 rounded-xl overflow-hidden transition-all bg-white hover:border-slate-300"
                      >
                        <button
                          type="button"
                          onClick={() => toggleAccordion(mod.moduleNumber)}
                          className="w-full p-4 sm:p-5 flex items-start sm:items-center justify-between gap-4 text-left bg-slate-50/60 hover:bg-slate-100/70 transition-colors cursor-pointer"
                        >
                          <div className="flex items-start sm:items-center gap-3.5">
                            <span className="w-8 h-8 rounded-lg bg-crmisa-navy text-white flex items-center justify-center font-black text-xs shrink-0 shadow-xs">
                              {mod.moduleNumber}
                            </span>
                            <div>
                              <h3 className="text-base font-bold text-crmisa-navy">
                                {mod.title}
                              </h3>
                              <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
                                <span>{mod.duration || '45 mins'}</span>
                                <span>•</span>
                                <span>{mod.topics?.length || 0} Core Topics</span>
                                {mod.keyDocuments?.length > 0 && (
                                  <>
                                    <span>•</span>
                                    <span className="text-blue-700 font-semibold">{mod.keyDocuments.length} Statutory Forms</span>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                          
                          <div className={`p-1.5 rounded-md text-slate-400 transition-transform ${isExpanded ? 'rotate-180 text-crmisa-navy' : ''}`}>
                            <ChevronDownIcon className="w-5 h-5" />
                          </div>
                        </button>

                        {isExpanded && (
                          <div className="p-5 border-t border-slate-200 bg-white space-y-4 text-sm animate-in fade-in duration-200">
                            {mod.description && (
                              <p className="text-slate-600 leading-relaxed font-medium">
                                {mod.description}
                              </p>
                            )}

                            {mod.topics && mod.topics.length > 0 && (
                              <div>
                                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Key Learning Topics:</h4>
                                <div className="space-y-1.5">
                                  {mod.topics.map((t, tIdx) => (
                                    <div key={tIdx} className="flex items-start gap-2 text-slate-700 text-xs sm:text-sm">
                                      <span className="text-blue-600 font-bold shrink-0 mt-0.5">•</span>
                                      <span>{t}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                            {mod.keyDocuments && mod.keyDocuments.length > 0 && (
                              <div className="p-3 bg-amber-50/60 rounded-lg border border-amber-200">
                                <h4 className="text-[11px] font-bold text-amber-900 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                                  <span>Official Documents &amp; Forms Covered:</span>
                                </h4>
                                <div className="flex flex-wrap gap-1.5">
                                  {mod.keyDocuments.map((doc, dIdx) => (
                                    <span key={dIdx} className="text-[11px] font-semibold text-amber-800 bg-white px-2 py-0.5 rounded border border-amber-200">
                                      📄 {doc}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            )}


            {/* Student Reviews Section */}
            <section className="pt-8 border-t border-slate-200">
              <h2 className="text-2xl font-bold text-crmisa-navy mb-6">Student Reviews</h2>
              
              <div className="flex items-center gap-4 mb-8 bg-slate-50 p-6 border border-slate-200 rounded-lg">
                <div className="text-center">
                  <div className="text-5xl font-bold text-crmisa-navy">{course.averageRating ? course.averageRating.toFixed(1) : '0.0'}</div>
                  <div className="flex items-center justify-center gap-1 my-2 text-amber-500">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star key={star} className={`w-4 h-4 ${star <= Math.round(course.averageRating || 0) ? 'fill-current' : 'text-slate-300'}`} />
                    ))}
                  </div>
                  <div className="text-sm text-slate-500">Course Rating</div>
                </div>
              </div>

              {reviews.length === 0 ? (
                <div className="p-8 text-center text-slate-500 border border-slate-200 bg-slate-50">
                  No reviews yet. Be the first to review this course after you complete it!
                </div>
              ) : (
                <div className="space-y-6">
                  {reviews.map((review) => (
                    <div key={review._id} className="border-b border-slate-100 pb-6 last:border-b-0 last:pb-0">
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
                          {review.student?.avatar ? (
                            <img src={review.student.avatar} alt={review.student?.name} className="w-12 h-12 rounded-full object-cover" />
                          ) : (
                            <span className="text-blue-700 font-bold text-lg">
                              {review.student?.name?.charAt(0) || 'U'}
                            </span>
                          )}
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-bold text-crmisa-navy">{review.student?.name || 'Anonymous User'}</h4>
                            <span className="text-xs text-slate-400">• {new Date(review.createdAt).toLocaleDateString()}</span>
                          </div>
                          <div className="flex items-center gap-1 mb-3 text-amber-500">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star key={star} className={`w-3.5 h-3.5 ${star <= review.rating ? 'fill-current' : 'text-slate-300'}`} />
                            ))}
                          </div>
                          <p className="text-slate-600 text-sm leading-relaxed">{review.comment}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Right Column (Flat Sticky Sidebar) */}
          <div className="lg:col-span-4 lg:sticky lg:top-28">
            <div className="border border-slate-200 bg-white">
              
              <div className="p-6 sm:p-8">
                <div className="mb-6">
                  <span className="text-3xl font-bold text-crmisa-navy">R{course.price}</span>
                </div>

                {isCompleted ? (
                  <button
                    onClick={() => navigate(`/course-premium/${courseId}?tab=review`)}
                    className="w-full py-3.5 bg-amber-500 hover:bg-amber-600 text-crmisa-navy font-bold text-lg transition-colors mb-4 flex items-center justify-center gap-2"
                  >
                    <Star className="w-5 h-5 fill-current" /> Review Course
                  </button>
                ) : isEnrolled ? (
                  <button
                    onClick={() => navigate(`/course-premium/${courseId}`)}
                    className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-lg transition-colors mb-4"
                  >
                    Start Learning
                  </button>
                ) : (
                  <div className="flex flex-col gap-3 mb-4">
                    <button
                      onClick={() => onOpenEnrol(course.title, course.price, courseId)}
                      className="w-full py-3.5 bg-crmisa-navy hover:bg-crmisa-accentNavy text-white font-semibold text-lg transition-colors shadow-sm"
                    >
                      Enroll Now
                    </button>
                    <button
                      onClick={() => {
                        if (!inCart) {
                          addToCart({ id: course._id, type: 'course', title: course.title, price: course.price, image: course.thumbnailUrl || course.defaultThumbnailUrl });
                        } else {
                          navigate('/cart');
                        }
                      }}
                      className="w-full py-3.5 bg-white border-2 border-crmisa-navy text-crmisa-navy hover:bg-slate-50 font-bold text-lg transition-colors flex items-center justify-center gap-2"
                    >
                      <span className="material-symbols-outlined">{inCart ? 'shopping_bag' : 'add_shopping_cart'}</span>
                      {inCart ? 'View Cart' : 'Add to Cart'}
                    </button>
                  </div>
                )}
                <p className="text-center text-sm text-slate-500 mb-8">30-Day Money-Back Guarantee</p>

                {/* Features List */}
                <div className="space-y-4">
                  <h4 className="font-semibold text-crmisa-navy mb-4">This course includes:</h4>
                  <div className="flex items-center gap-3 text-slate-700">
                    <Video className="w-5 h-5 text-slate-400" />
                    <span>1 on-demand course video</span>
                  </div>
                  <div className="flex items-center gap-3 text-slate-700">
                    <Clock className="w-5 h-5 text-slate-400" />
                    <span>{course.validityPeriod ? `${course.validityPeriod} Months access` : 'Full lifetime access'}</span>
                  </div>
                  <div className="flex items-center gap-3 text-slate-700">
                    <Award className="w-5 h-5 text-slate-400" />
                    <span>Certificate of completion</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
      
      {/* Mobile Sticky Bottom Bar (Flat) */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-slate-200 flex items-center justify-between gap-4 z-50">
        <div className="flex flex-col">
          <span className="text-xl font-bold text-crmisa-navy">R{course.price}</span>
        </div>
        {isCompleted ? (
          <button
            onClick={() => navigate(`/course-premium/${courseId}?tab=review`)}
            className="flex-1 py-3 bg-amber-500 hover:bg-amber-600 text-crmisa-navy font-bold text-center flex items-center justify-center gap-2"
          >
            <Star className="w-4 h-4 fill-current" /> Review Course
          </button>
        ) : isEnrolled ? (
          <button
            onClick={() => navigate(`/course-premium/${courseId}`)}
            className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-center"
          >
            Start Learning
          </button>
        ) : (
          <div className="flex-1 flex gap-2">
            <button
              onClick={() => onOpenEnrol(course.title, `R${course.price}`, courseId)}
              className="flex-1 py-3 bg-crmisa-navy text-white font-semibold text-center rounded-lg shadow-sm"
            >
              Enroll
            </button>
            <button
              onClick={() => {
                if (!inCart) {
                  addToCart({ id: course._id, type: 'course', title: course.title, price: course.price, image: course.thumbnailUrl || course.defaultThumbnailUrl });
                } else {
                  navigate('/cart');
                }
              }}
              className="px-4 py-3 bg-slate-100 text-crmisa-navy border border-slate-300 font-semibold flex items-center justify-center rounded-lg"
              title="Add to Cart"
            >
              <span className="material-symbols-outlined">{inCart ? 'shopping_bag' : 'add_shopping_cart'}</span>
            </button>
          </div>
        )}
      </div>

    </div>
  );
}
