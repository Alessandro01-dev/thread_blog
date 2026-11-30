import { Container, Row, Col, Spinner, Alert } from "react-bootstrap";
import SingleArticleCard from "./singleArticleCard/SingleArticleCard";
import useBlogPosts from "../../hooks/useBlogPosts";
import { useEffect, useState } from "react";
import CardsListingPagination from "./cardsListingPagination/CardsListingPagination";

const ArticleCardsListing = () => {
  const { getBlogPosts, blogPostsData, blogPostsIsLoading, blogPostsError } =
    useBlogPosts();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(4);

  useEffect(() => {
    getBlogPosts(page, pageSize);
    window.scrollTo(0, 0);
  }, [page, pageSize]);

  const firstCurrentPagePostNumber = (page - 1) * pageSize + 1;
  const lastCurrentPagePostNumber = Math.min(
    page * pageSize,
    blogPostsData.totalBlogPosts || 0,
  );

  const hasLoadedPosts =
    !blogPostsIsLoading &&
    !blogPostsError &&
    blogPostsData?.blogPosts?.length > 0;
  const isEmpty =
    !blogPostsIsLoading &&
    !blogPostsError &&
    blogPostsData?.blogPosts?.length === 0;

  return (
    <Container className="py-5">
      {hasLoadedPosts && (
        <Row>
          <Col>
            <p className="text-secondary small">
              page {page} of {blogPostsData.totalPages} (
              {firstCurrentPagePostNumber} - {lastCurrentPagePostNumber}{" "}
              articles of {blogPostsData.totalBlogPosts} total results)
            </p>
          </Col>
        </Row>
      )}

      <Row className="g-3">
        {blogPostsIsLoading && <Spinner className="m-auto mt-5" />}

        {!blogPostsIsLoading && blogPostsError && (
          <Col>
            <Alert variant="danger" className="text-center my-4">
              Oops! Something went wrong while loading articles:{" "}
              {blogPostsError}
            </Alert>
          </Col>
        )}

        {isEmpty && (
          <Col>
            <Alert variant="info" className="text-center my-4">
              No articles found. Check back later for new content!
            </Alert>
          </Col>
        )}

        {hasLoadedPosts &&
          blogPostsData.blogPosts.map((blogPost) => (
            <SingleArticleCard
              key={blogPost._id}
              title={blogPost.title}
              coverImg={blogPost.cover}
              author={`${blogPost.author.name} ${blogPost.author.surname}`}
              authorAvatar={`${blogPost.author.avatar}`}
              blogPostId={blogPost._id}
            />
          ))}
      </Row>

      {hasLoadedPosts && (
        <Row>
          <Col>
            <CardsListingPagination
              page={page}
              setPage={setPage}
              totalPages={blogPostsData.totalPages}
            />
          </Col>
        </Row>
      )}
    </Container>
  );
};

export default ArticleCardsListing;
