
using Azure.Storage.Blobs;
using Azure.Storage.Blobs.Models;

namespace api.Services.Storage
{
    public class BlobStorageService
    {
        private readonly BlobServiceClient _blobServiceClient;

        public BlobStorageService(BlobServiceClient blobServiceClient)
        {
            _blobServiceClient = blobServiceClient;
        }

        // Existing post-image upload
        public Task<string> UploadImageAsync(
            Stream fileStream,
            string contentType)
        {
            return UploadToContainerAsync(
                fileStream,
                contentType,
                "post-images"
            );
        }

        // New profile-picture upload
        public Task<string> UploadProfilePictureAsync(
            Stream fileStream,
            string contentType)
        {
            return UploadToContainerAsync(
                fileStream,
                contentType,
                "profile-pictures"
            );
        }

        private async Task<string> UploadToContainerAsync(
            Stream fileStream,
            string contentType,
            string containerName)
        {
            var extension = contentType.ToLowerInvariant() switch
            {
                "image/jpeg" => ".jpg",
                "image/png" => ".png",
                "image/webp" => ".webp",
                "image/gif" => ".gif",
                _ => throw new ArgumentException("Unsupported image type.")
            };

            var containerClient =
                _blobServiceClient.GetBlobContainerClient(containerName);

            var uniqueFileName = $"{Guid.NewGuid()}{extension}";
            var blobClient = containerClient.GetBlobClient(uniqueFileName);

            await blobClient.UploadAsync(
                fileStream,
                new BlobUploadOptions
                {
                    HttpHeaders = new BlobHttpHeaders
                    {
                        ContentType = contentType
                    }
                });

            return blobClient.Uri.ToString();
        }

        // Existing post-image deletion
        public Task DeleteImageAsync(string imageUrl)
        {
            return DeleteFromContainerAsync(imageUrl, "post-images");
        }

        // New profile-picture deletion
        public Task DeleteProfilePictureAsync(string imageUrl)
        {
            return DeleteFromContainerAsync(imageUrl, "profile-pictures");
        }

        private async Task DeleteFromContainerAsync(
            string imageUrl,
            string containerName)
        {
            if (string.IsNullOrWhiteSpace(imageUrl))
                return;

            if (!Uri.TryCreate(imageUrl, UriKind.Absolute, out var uri))
                return;

            var containerClient =
                _blobServiceClient.GetBlobContainerClient(containerName);

            var containerUri = containerClient.Uri;
            var expectedPath = containerUri.AbsolutePath.TrimEnd('/') + "/";

            // Only allow deletion from the specified container.
            if (uri.Host != containerUri.Host ||
                !uri.AbsolutePath.StartsWith(
                    expectedPath,
                    StringComparison.OrdinalIgnoreCase))
            {
                return;
            }

            var blobName = Uri.UnescapeDataString(
                uri.AbsolutePath[expectedPath.Length..]);

            if (string.IsNullOrWhiteSpace(blobName))
                return;

            var blobClient = containerClient.GetBlobClient(blobName);

            await blobClient.DeleteIfExistsAsync();
        }
    }
}
